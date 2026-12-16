import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { AuthError, requireCustomerUser, verifyRequestOrigin } from "@/lib/auth";
import { cardReplacementRequestSchema } from "@/lib/validators";
import { createNotification, logAudit } from "@/lib/audit";
import { getClientIp } from "@/lib/utils";

export async function POST(request: Request) {
  if (!verifyRequestOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  try {
    const { user } = await requireCustomerUser();
    if (!user.customer) {
      return NextResponse.json({ error: "Customer profile not found" }, { status: 404 });
    }

    const body = await request.json();
    const parsed = cardReplacementRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid replacement request" },
        { status: 400 }
      );
    }

    const card = await prisma.issuedCard.findFirst({
      where: {
        id: parsed.data.previousCardId,
        customerId: user.customer.id,
      },
    });

    if (!card) {
      return NextResponse.json({ error: "Selected card not found" }, { status: 404 });
    }

    const replacement = await prisma.cardReplacement.create({
      data: {
        customerId: user.customer.id,
        previousCardId: card.id,
        reason: parsed.data.reason,
        status: "PENDING_REVIEW",
      },
    });

    await createNotification({
      customerId: user.customer.id,
      type: "INFO",
      title: `Replacement Requested for •••• ${card.lastFour}`,
      message: `Reason: ${parsed.data.reason.replaceAll("_", " ")}. Our banking operations team will review and issue a replacement.`,
    });

    await logAudit({
      action: "CUSTOMER_REPLACEMENT_REQUESTED",
      entityType: "CardReplacement",
      entityId: replacement.id,
      metadata: { previousCardId: card.id, reason: parsed.data.reason },
      ipAddress: getClientIp(request.headers),
    });

    return NextResponse.json({ replacement }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to request replacement" }, { status: 500 });
  }
}
