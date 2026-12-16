import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { AuthError, requireAdminUser, verifyRequestOrigin } from "@/lib/auth";
import { adminReplacementActionSchema } from "@/lib/validators";
import { blockIssuerCard, submitCardIssuanceRequest } from "@/lib/card-issuer";
import { createNotification, logAudit } from "@/lib/audit";
import { renderEmailTemplate, sendAndLogEmail } from "@/lib/email";
import { getClientIp } from "@/lib/utils";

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
    const parsed = adminReplacementActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid request" },
        { status: 400 }
      );
    }

    const rep = await prisma.cardReplacement.findUnique({
      where: { id },
      include: {
        customer: { include: { user: true } },
        previousCard: true,
      },
    });

    if (!rep) {
      return NextResponse.json({ error: "Replacement request not found" }, { status: 404 });
    }

    const { action, reviewNote } = parsed.data;

    if (action === "REJECT") {
      const updated = await prisma.cardReplacement.update({
        where: { id: rep.id },
        data: { status: "REJECTED", reviewNote, reviewedBy: admin.id },
      });
      await logAudit({
        adminId: admin.id,
        action: "REPLACEMENT_REJECTED",
        entityType: "CardReplacement",
        entityId: rep.id,
        metadata: { reviewNote },
        ipAddress: getClientIp(request.headers),
      });
      return NextResponse.json({ replacement: updated });
    }

    // Block previous card & issue replacement through authorized issuer
    await blockIssuerCard(rep.previousCard.issuerCardReference);

    const issuance = await submitCardIssuanceRequest({
      customerId: rep.customerId,
      fullName: rep.customer.fullName,
      email: rep.customer.user.email,
      cardType: rep.previousCard.cardType,
      preferredBrand: rep.previousCard.cardBrand,
    });

    const [updatedRep, newCard] = await prisma.$transaction([
      prisma.cardReplacement.update({
        where: { id: rep.id },
        data: { status: "ISSUED", reviewNote, reviewedBy: admin.id },
      }),
      prisma.issuedCard.create({
        data: {
          customerId: rep.customerId,
          issuerCardReference: issuance.issuerCardReference,
          cardBrand: issuance.cardBrand,
          lastFour: issuance.lastFour,
          expiryMonth: issuance.expiryMonth,
          expiryYear: issuance.expiryYear,
          cardType: rep.previousCard.cardType,
          cardholderName: rep.customer.fullName,
          cardStatus: issuance.cardStatus,
          deliveryStatus: issuance.deliveryStatus,
          isDemo: issuance.isDemo,
        },
      }),
      prisma.issuedCard.update({
        where: { id: rep.previousCardId },
        data: { cardStatus: "REPLACED" },
      }),
    ]);

    await logAudit({
      adminId: admin.id,
      action: "REPLACEMENT_CARD_ISSUED",
      entityType: "CardReplacement",
      entityId: rep.id,
      metadata: {
        previousCardId: rep.previousCardId,
        newIssuerRef: newCard.issuerCardReference,
        newLastFour: newCard.lastFour,
        reviewNote,
      },
      ipAddress: getClientIp(request.headers),
    });

    await createNotification({
      customerId: rep.customerId,
      type: "SUCCESS",
      title: `Replacement Card Issued (•••• ${newCard.lastFour})`,
      message: `Previous card •••• ${rep.previousCard.lastFour} is permanently blocked. Your replacement card is ready.`,
    });

    const tpl = renderEmailTemplate("replacement_approved", {
      customerName: rep.customer.fullName,
      referenceNumber: rep.id.slice(-8).toUpperCase(),
      customMessage: reviewNote,
    });

    await sendAndLogEmail({
      recipient: rep.customer.user.email,
      templateKey: "replacement_approved",
      subject: tpl.subject,
      text: tpl.text,
      html: tpl.html,
      sentByAdminId: admin.id,
    });

    return NextResponse.json({ replacement: updatedRep, newCard });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to process replacement" }, { status: 500 });
  }
}
