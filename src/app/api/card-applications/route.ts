import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  generateTokenHex,
  getCurrentUser,
  verifyRequestOrigin,
} from "@/lib/auth";
import { cardApplicationSchema } from "@/lib/validators";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  generateAccountNumber,
  generateApplicationReference,
  getClientIp,
} from "@/lib/utils";
import { createNotification, logAudit } from "@/lib/audit";
import { renderEmailTemplate, sendAndLogEmail } from "@/lib/email";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const referenceNumber = searchParams.get("referenceNumber")?.trim().toUpperCase();
  const email = searchParams.get("email")?.trim().toLowerCase();

  if (referenceNumber && email) {
    const app = await prisma.cardApplication.findUnique({
      where: { referenceNumber },
      include: {
        customer: {
          include: { user: { select: { email: true, emailVerified: true } } },
        },
        issuedCard: true,
      },
    });
    if (!app || app.customer.user.email.toLowerCase() !== email) {
      return NextResponse.json(
        { error: "No matching card application found." },
        { status: 404 }
      );
    }
    return NextResponse.json({ application: app });
  }

  const current = await getCurrentUser();
  if (!current) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  if (current.user.role === "ADMIN") {
    const apps = await prisma.cardApplication.findMany({
      orderBy: { submittedAt: "desc" },
      include: {
        customer: { include: { user: { select: { email: true, emailVerified: true } } } },
        issuedCard: true,
      },
    });
    return NextResponse.json({ applications: apps });
  }

  if (!current.user.customer) {
    return NextResponse.json({ applications: [] });
  }

  const apps = await prisma.cardApplication.findMany({
    where: { customerId: current.user.customer.id },
    orderBy: { submittedAt: "desc" },
    include: { issuedCard: true },
  });
  return NextResponse.json({ applications: apps });
}

export async function POST(request: Request) {
  if (!verifyRequestOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  const ip = getClientIp(request.headers);
  const rl = checkRateLimit(`card-app:${ip}`, 15, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many applications submitted. Please wait." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  try {
    const body = await request.json();
    const parsed = cardApplicationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Validation failed",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const current = await getCurrentUser();

    let customerId = current?.user.customer?.id;
    let userId = current?.user.id;
    let emailVerified = current?.user.emailVerified ?? false;

    if (customerId) {
      await prisma.customer.update({
        where: { id: customerId },
        data: {
          fullName: data.fullName,
          phone: data.phone,
          country: data.country,
          address: data.address ?? "",
          dateOfBirth: data.dateOfBirth,
        },
      });
    } else {
      let user = await prisma.user.findUnique({
        where: { email: data.email },
        include: { customer: true },
      });

      if (!user) {
        user = await prisma.user.create({
          data: {
            email: data.email,
            passwordHash: null,
            isGuest: true,
            role: "CUSTOMER",
            emailVerified: false,
            emailVerifyToken: generateTokenHex(24),
            customer: {
              create: {
                fullName: data.fullName,
                phone: data.phone,
                country: data.country,
                address: data.address ?? "",
                dateOfBirth: data.dateOfBirth,
                accountNumber: generateAccountNumber(),
                accountStatus: "PENDING_REVIEW",
              },
            },
          },
          include: { customer: true },
        });
      } else if (!user.customer) {
        const cust = await prisma.customer.create({
          data: {
            userId: user.id,
            fullName: data.fullName,
            phone: data.phone,
            country: data.country,
            address: data.address ?? "",
            dateOfBirth: data.dateOfBirth,
            accountNumber: generateAccountNumber(),
            accountStatus: "PENDING_REVIEW",
          },
        });
        user = { ...user, customer: cust };
      } else {
        await prisma.customer.update({
          where: { id: user.customer.id },
          data: {
            fullName: data.fullName,
            phone: data.phone,
            country: data.country,
            address: data.address ?? "",
            dateOfBirth: data.dateOfBirth,
          },
        });
      }

      customerId = user.customer!.id;
      userId = user.id;
      emailVerified = user.emailVerified;
    }

    const requestType =
      data.cardType === "REPLACEMENT_CARD" ? "REPLACEMENT" : "NEW_CARD";

    // Simple fraud/risk indicator screening
    const recentCount = await prisma.cardApplication.count({
      where: {
        customerId,
        submittedAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      },
    });

    let riskLevel: "LOW" | "MEDIUM" | "HIGH" = "LOW";
    const riskNotesList: string[] = [];
    if (!emailVerified) {
      riskLevel = "MEDIUM";
      riskNotesList.push("Customer email ownership pending verification.");
    }
    if (data.replacementReason === "SUSPECTED_UNAUTHORIZED_ACTIVITY") {
      riskLevel = "HIGH";
      riskNotesList.push("Suspected unauthorized activity reported by applicant.");
    }
    if (recentCount >= 3) {
      riskLevel = "HIGH";
      riskNotesList.push(`${recentCount} card applications submitted within 24 hours.`);
    }

    // Generate unique reference number VC-APP-YYYY-XXX
    const totalCount = await prisma.cardApplication.count();
    let seq = totalCount + 1;
    let referenceNumber = generateApplicationReference(seq);
    while (
      await prisma.cardApplication.findUnique({ where: { referenceNumber } })
    ) {
      seq += 1;
      referenceNumber = generateApplicationReference(seq);
    }

    const created = await prisma.cardApplication.create({
      data: {
        referenceNumber,
        customerId,
        cardType: data.cardType,
        requestType,
        deliveryPreference: data.deliveryPreference,
        replacementReason: data.replacementReason ?? null,
        existingCardBrand: data.existingCardBrand ?? null,
        existingCardLastFour: data.existingCardLastFour ?? null,
        existingExpiryMonth: data.existingExpiryMonth ?? null,
        existingExpiryYear: data.existingExpiryYear ?? null,
        issuingBank: data.issuingBank ?? null,
        status: "PENDING_REVIEW",
        completenessStatus: "COMPLETE",
        documentationStatus: emailVerified ? "VERIFIED" : "PENDING",
        riskLevel,
        riskNotes:
          riskNotesList.length > 0
            ? riskNotesList.join(" ")
            : "Standard screening passed; awaiting banking operations review.",
        isDemo: process.env.NEXT_PUBLIC_DEMO_MODE !== "false",
      },
    });

    await createNotification({
      customerId,
      type: "INFO",
      title: `Card Application ${referenceNumber} Received`,
      message: `Your ${data.cardType.replaceAll("_", " ").toLowerCase()} application is pending review by our banking operations team.`,
    });

    const tpl = renderEmailTemplate("application_received", {
      customerName: data.fullName,
      referenceNumber,
    });

    await sendAndLogEmail({
      applicationId: created.id,
      recipient: data.email,
      templateKey: "application_received",
      subject: tpl.subject,
      text: tpl.text,
      html: tpl.html,
    });

    await logAudit({
      adminId: null,
      action: "CARD_APPLICATION_SUBMITTED",
      entityType: "CardApplication",
      entityId: created.id,
      metadata: {
        referenceNumber,
        userId,
        cardType: data.cardType,
        riskLevel,
      },
      ipAddress: ip,
    });

    return NextResponse.json({ application: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/card-applications error:", err);
    return NextResponse.json(
      { error: "Unable to submit card application" },
      { status: 500 }
    );
  }
}
