import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { AuthError, requireAdminUser, verifyRequestOrigin } from "@/lib/auth";
import { adminReviewActionSchema } from "@/lib/validators";
import { submitCardIssuanceRequest } from "@/lib/card-issuer";
import { createNotification, logAudit } from "@/lib/audit";
import { renderEmailTemplate, sendAndLogEmail } from "@/lib/email";
import { getClientIp } from "@/lib/utils";
import { ApplicationStatus } from "@prisma/client";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifyRequestOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  try {
    const { user: admin } = await requireAdminUser();
    const { id } = await context.params;

    const body = await request.json();
    const parsed = adminReviewActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid review request" },
        { status: 400 }
      );
    }

    const app = await prisma.cardApplication.findUnique({
      where: { id },
      include: {
        customer: { include: { user: true } },
        issuedCard: true,
      },
    });

    if (!app) {
      return NextResponse.json({ error: "Card application not found" }, { status: 404 });
    }

    const { action, reviewNote, cardBrand, identityVerificationStatus, sendEmail } =
      parsed.data;

    let nextStatus: ApplicationStatus = app.status;
    let issuedCard = app.issuedCard;

    if (action === "APPROVE") {
      // Card Issuance Workflow (Section 8)
      if (!issuedCard) {
        const issuance = await submitCardIssuanceRequest({
          customerId: app.customerId,
          fullName: app.customer.fullName,
          email: app.customer.user.email,
          cardType: app.cardType,
          preferredBrand: cardBrand,
        });

        issuedCard = await prisma.issuedCard.create({
          data: {
            customerId: app.customerId,
            applicationId: app.id,
            issuerCardReference: issuance.issuerCardReference,
            cardBrand: issuance.cardBrand,
            lastFour: issuance.lastFour,
            expiryMonth: issuance.expiryMonth,
            expiryYear: issuance.expiryYear,
            cardType: app.cardType,
            cardholderName: app.customer.fullName,
            cardStatus: issuance.cardStatus,
            deliveryStatus: issuance.deliveryStatus,
            isDemo: issuance.isDemo,
          },
        });
      }

      nextStatus = "ISSUED";

      await prisma.customer.update({
        where: { id: app.customerId },
        data: {
          accountStatus: "ACTIVE",
          identityVerificationStatus: identityVerificationStatus ?? "VERIFIED",
        },
      });
    } else if (action === "REJECT") {
      nextStatus = "REJECTED";
    } else if (action === "REQUEST_INFO") {
      nextStatus = "ADDITIONAL_INFO_REQUIRED";
    } else if (action === "ESCALATE") {
      nextStatus = "ESCALATED";
    }

    const updated = await prisma.cardApplication.update({
      where: { id: app.id },
      data: {
        status: nextStatus,
        reviewNote,
        reviewedBy: admin.id,
        reviewedAt: new Date(),
      },
      include: { issuedCard: true },
    });

    if (identityVerificationStatus && action !== "APPROVE") {
      await prisma.customer.update({
        where: { id: app.customerId },
        data: { identityVerificationStatus },
      });
    }

    await logAudit({
      adminId: admin.id,
      action: `ADMIN_APPLICATION_${action}`,
      entityType: "CardApplication",
      entityId: app.id,
      metadata: {
        referenceNumber: app.referenceNumber,
        nextStatus,
        issuerCardReference: issuedCard?.issuerCardReference,
        reviewNote,
      },
      ipAddress: getClientIp(request.headers),
    });

    await createNotification({
      customerId: app.customerId,
      type: action === "APPROVE" ? "SUCCESS" : action === "REJECT" ? "ERROR" : "WARNING",
      title:
        action === "APPROVE"
          ? `Card Issued for ${app.referenceNumber} (•••• ${issuedCard?.lastFour})`
          : `Application ${app.referenceNumber}: ${nextStatus.replaceAll("_", " ")}`,
      message: reviewNote,
    });

    if (sendEmail) {
      if (action === "APPROVE") {
        const approvedTpl = renderEmailTemplate("application_approved", {
          customerName: app.customer.fullName,
          referenceNumber: app.referenceNumber,
          customMessage: reviewNote,
        });
        await sendAndLogEmail({
          applicationId: app.id,
          recipient: app.customer.user.email,
          templateKey: "application_approved",
          subject: approvedTpl.subject,
          text: approvedTpl.text,
          html: approvedTpl.html,
          sentByAdminId: admin.id,
        });

        const issuedTpl = renderEmailTemplate("card_issued", {
          customerName: app.customer.fullName,
          referenceNumber: app.referenceNumber,
        });
        await sendAndLogEmail({
          applicationId: app.id,
          recipient: app.customer.user.email,
          templateKey: "card_issued",
          subject: issuedTpl.subject,
          text: issuedTpl.text,
          html: issuedTpl.html,
          sentByAdminId: admin.id,
        });
      } else {
        const key =
          action === "REJECT" ? "application_rejected" : "additional_info_requested";
        const tpl = renderEmailTemplate(key, {
          customerName: app.customer.fullName,
          referenceNumber: app.referenceNumber,
          customMessage: reviewNote,
        });
        await sendAndLogEmail({
          applicationId: app.id,
          recipient: app.customer.user.email,
          templateKey: key,
          subject: tpl.subject,
          text: tpl.text,
          html: tpl.html,
          sentByAdminId: admin.id,
        });
      }
    }

    return NextResponse.json({ application: updated, issuedCard });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("Admin review error:", err);
    return NextResponse.json({ error: "Failed to record review" }, { status: 500 });
  }
}
