import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { AuthError, requireCustomerUser, verifyRequestOrigin } from "@/lib/auth";
import { createNotification, logAudit } from "@/lib/audit";
import { blockIssuerCard } from "@/lib/card-issuer";
import { getClientIp } from "@/lib/utils";

export async function GET() {
  try {
    const { user } = await requireCustomerUser();
    if (!user.customer) {
      return NextResponse.json({ cards: [], applications: [], replacements: [], transactions: [] });
    }

    const [cards, applications, replacements, transactions] = await Promise.all([
      prisma.issuedCard.findMany({
        where: { customerId: user.customer.id },
        orderBy: { issuedAt: "desc" },
      }),
      prisma.cardApplication.findMany({
        where: { customerId: user.customer.id },
        orderBy: { submittedAt: "desc" },
      }),
      prisma.cardReplacement.findMany({
        where: { customerId: user.customer.id },
        include: { previousCard: true },
        orderBy: { createdAt: "desc" },
      }),
      prisma.transaction.findMany({
        where: { customerId: user.customer.id },
        orderBy: { createdAt: "desc" },
        take: 25,
      }),
    ]);

    return NextResponse.json({ cards, applications, replacements, transactions });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to load cards" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  if (!verifyRequestOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  try {
    const { user } = await requireCustomerUser();
    if (!user.customer) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 });
    }

    const body = await request.json();
    const cardId = typeof body?.cardId === "string" ? body.cardId : "";
    const action = typeof body?.action === "string" ? body.action : "";

    const card = await prisma.issuedCard.findFirst({
      where: { id: cardId, customerId: user.customer.id },
    });

    if (!card) {
      return NextResponse.json({ error: "Card not found" }, { status: 404 });
    }

    if (action === "FREEZE") {
      if (card.cardStatus === "BLOCKED" || card.cardStatus === "REPLACED") {
        return NextResponse.json({ error: "Blocked cards cannot be frozen." }, { status: 400 });
      }
      const updated = await prisma.issuedCard.update({
        where: { id: card.id },
        data: { cardStatus: "FROZEN" },
      });
      await createNotification({
        customerId: user.customer.id,
        type: "WARNING",
        title: `Card •••• ${card.lastFour} Frozen`,
        message: "Your card has been temporarily frozen. Unfreeze it anytime from My Cards.",
      });
      return NextResponse.json({ card: updated });
    }

    if (action === "UNFREEZE") {
      if (card.cardStatus !== "FROZEN") {
        return NextResponse.json({ error: "Only frozen cards can be unfrozen." }, { status: 400 });
      }
      const updated = await prisma.issuedCard.update({
        where: { id: card.id },
        data: { cardStatus: "ACTIVE" },
      });
      await createNotification({
        customerId: user.customer.id,
        type: "SUCCESS",
        title: `Card •••• ${card.lastFour} Reactivated`,
        message: "Your card is now active for transactions.",
      });
      return NextResponse.json({ card: updated });
    }

    if (action === "REPORT_LOST" || action === "REPORT_STOLEN") {
      const reason = action === "REPORT_STOLEN" ? "STOLEN_CARD" : "LOST_CARD";
      await blockIssuerCard(card.issuerCardReference);

      const [updatedCard, replacement] = await prisma.$transaction([
        prisma.issuedCard.update({
          where: { id: card.id },
          data: { cardStatus: "BLOCKED" },
        }),
        prisma.cardReplacement.create({
          data: {
            customerId: user.customer.id,
            previousCardId: card.id,
            reason,
            status: "PREVIOUS_CARD_BLOCKED",
            reviewNote: `Customer reported ${reason.replaceAll("_", " ").toLowerCase()}; previous card blocked immediately.`,
          },
        }),
      ]);

      await createNotification({
        customerId: user.customer.id,
        type: "ERROR",
        title: `Card •••• ${card.lastFour} Blocked & Replacement Requested`,
        message: "Your card was blocked immediately for protection and a replacement request was queued for admin review.",
      });

      await logAudit({
        action: `CUSTOMER_${action}`,
        entityType: "IssuedCard",
        entityId: card.id,
        metadata: { lastFour: card.lastFour, replacementId: replacement.id },
        ipAddress: getClientIp(request.headers),
      });

      return NextResponse.json({ card: updatedCard, replacement });
    }

    return NextResponse.json({ error: "Unsupported card action" }, { status: 400 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to update card" }, { status: 500 });
  }
}
