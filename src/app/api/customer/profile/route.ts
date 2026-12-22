import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  AuthError,
  generateTokenHex,
  requireCustomerUser,
  verifyRequestOrigin,
} from "@/lib/auth";
import { profileUpdateSchema } from "@/lib/validators";
import { logAudit } from "@/lib/audit";
import { getClientIp } from "@/lib/utils";
import { renderEmailTemplate, sendAndLogEmail } from "@/lib/email";

export async function PATCH(request: Request) {
  if (!verifyRequestOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  try {
    const { user } = await requireCustomerUser();
    if (!user.customer) {
      return NextResponse.json({ error: "Customer profile not found" }, { status: 404 });
    }

    const body = await request.json();
    const parsed = profileUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const updated = await prisma.customer.update({
      where: { id: user.customer.id },
      data: {
        fullName: parsed.data.fullName,
        phone: parsed.data.phone,
        country: parsed.data.country,
        address: parsed.data.address ?? "",
        dateOfBirth: parsed.data.dateOfBirth,
      },
    });

    await logAudit({
      action: "CUSTOMER_PROFILE_UPDATED",
      entityType: "Customer",
      entityId: updated.id,
      ipAddress: getClientIp(request.headers),
    });

    return NextResponse.json({ customer: updated });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!verifyRequestOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  try {
    const { user } = await requireCustomerUser();
    if (process.env.NEXT_PUBLIC_DEMO_MODE !== "false") {
      await prisma.user.update({
        where: { id: user.id },
        data: { emailVerified: true, emailVerifiedAt: new Date(), emailVerifyToken: null },
      });
      return NextResponse.json({ message: "Demo account email ownership confirmed." });
    }
    if (user.emailVerified) {
      return NextResponse.json({ message: "Email is already verified" });
    }

    const token = generateTokenHex(24);
    await prisma.user.update({
      where: { id: user.id },
      data: { emailVerifyToken: token },
    });

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const verificationUrl = `${appUrl}/verify-email?token=${token}`;
    const tpl = renderEmailTemplate("registration_confirmation", {
      customerName: user.customer?.fullName ?? user.email,
      verificationUrl,
    });

    await sendAndLogEmail({
      recipient: user.email,
      templateKey: "registration_confirmation",
      subject: tpl.subject,
      text: tpl.text,
      html: tpl.html,
    });

    return NextResponse.json({
      message: "Verification email dispatched.",
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to send verification email" }, { status: 500 });
  }
}
