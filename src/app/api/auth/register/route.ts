import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  generateTokenHex,
  hashPassword,
  setSessionCookie,
  verifyRequestOrigin,
} from "@/lib/auth";
import { registerSchema } from "@/lib/validators";
import { checkRateLimit } from "@/lib/rate-limit";
import { generateAccountNumber, getClientIp } from "@/lib/utils";
import { createNotification, logAudit } from "@/lib/audit";
import { renderEmailTemplate, sendAndLogEmail } from "@/lib/email";

export async function POST(request: Request) {
  if (!verifyRequestOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  const ip = getClientIp(request.headers);
  const rl = checkRateLimit(`register:${ip}`, 10, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many registration attempts. Please try again later." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const isDemoMode = process.env.NEXT_PUBLIC_DEMO_MODE !== "false";
    const existing = await prisma.user.findUnique({
      where: { email: data.email },
      include: { customer: true },
    });

    if (existing && !existing.isGuest) {
      return NextResponse.json(
        { error: "An account with this email address already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(data.password);
    const verifyToken = generateTokenHex(24);
    const accountNumber = generateAccountNumber();

    const created = existing?.isGuest
      ? await prisma.user.update({
          where: { id: existing.id },
          data: {
            passwordHash,
            isGuest: false,
            emailVerified: isDemoMode ? true : existing.emailVerified,
            emailVerifiedAt: isDemoMode
              ? existing.emailVerifiedAt ?? new Date()
              : existing.emailVerifiedAt,
            emailVerifyToken:
              isDemoMode || existing.emailVerified ? null : verifyToken,
            customer: {
              upsert: {
                create: {
                  fullName: data.fullName,
                  phone: data.phone,
                  country: data.country,
                  address: data.address ?? "",
                  dateOfBirth: data.dateOfBirth,
                  accountNumber,
                  accountStatus: "PENDING_REVIEW",
                },
                update: {
                  fullName: data.fullName,
                  phone: data.phone,
                  country: data.country,
                  address: data.address ?? "",
                  dateOfBirth: data.dateOfBirth,
                },
              },
            },
          },
          include: { customer: true },
        })
      : await prisma.user.create({
          data: {
            email: data.email,
            passwordHash,
            isGuest: false,
            role: "CUSTOMER",
            emailVerified: isDemoMode,
            emailVerifiedAt: isDemoMode ? new Date() : null,
            emailVerifyToken: isDemoMode ? null : verifyToken,
            customer: {
              create: {
                fullName: data.fullName,
                phone: data.phone,
                country: data.country,
                address: data.address ?? "",
                dateOfBirth: data.dateOfBirth,
                accountNumber,
                accountStatus: "PENDING_REVIEW",
              },
            },
          },
          include: { customer: true },
        });

    await setSessionCookie({
      userId: created.id,
      email: created.email,
      role: "CUSTOMER",
      emailVerified: created.emailVerified,
      mfaVerified: false,
    });

    if (!isDemoMode) {
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
      const verificationUrl = `${appUrl}/verify-email?token=${verifyToken}`;
      const tpl = renderEmailTemplate("registration_confirmation", {
        customerName: data.fullName,
        verificationUrl,
      });

      await sendAndLogEmail({
        recipient: created.email,
        templateKey: "registration_confirmation",
        subject: tpl.subject,
        text: tpl.text,
        html: tpl.html,
      });
    }

    await createNotification({
      customerId: created.customer!.id,
      type: "INFO",
      title: "Welcome to BOA Digital Banking",
      message: isDemoMode
        ? "Your demo account is ready. You can now access your customer dashboard."
        : "Confirm your email address and apply for your Virtual or Physical Debit Card.",
    });

    await logAudit({
      action: "CUSTOMER_ACCOUNT_OPENED",
      entityType: "Customer",
      entityId: created.customer!.id,
      metadata: { fullName: data.fullName, country: data.country },
      ipAddress: ip,
    });

    return NextResponse.json(
      {
        message: isDemoMode
          ? "Digital banking account opened. Your demo dashboard is ready."
          : "Digital banking account opened. Please confirm your email address.",
        user: {
          id: created.id,
          email: created.email,
          role: created.role,
          emailVerified: created.emailVerified,
          customer: created.customer,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}
