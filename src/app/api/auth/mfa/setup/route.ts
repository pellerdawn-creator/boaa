import { NextResponse } from "next/server";
import QRCode from "qrcode";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, setSessionCookie, verifyRequestOrigin } from "@/lib/auth";
import { buildOtpAuthUri, generateBase32Secret, verifyTotpCode } from "@/lib/totp";
import { logAudit } from "@/lib/audit";
import { getClientIp } from "@/lib/utils";

export async function GET() {
  const current = await getCurrentUser();
  if (!current) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  let secret = current.user.mfaSecret;
  if (!secret) {
    secret = generateBase32Secret();
    await prisma.user.update({
      where: { id: current.user.id },
      data: { mfaSecret: secret },
    });
  }

  const uri = buildOtpAuthUri(current.user.email, secret);
  const qrDataUrl = await QRCode.toDataURL(uri);

  return NextResponse.json({
    mfaEnabled: current.user.mfaEnabled,
    secret,
    qrDataUrl,
  });
}

export async function POST(request: Request) {
  if (!verifyRequestOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  const current = await getCurrentUser();
  if (!current) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const body = await request.json();
  const code = typeof body?.code === "string" ? body.code.trim() : "";

  if (!current.user.mfaSecret || !verifyTotpCode(current.user.mfaSecret, code)) {
    return NextResponse.json(
      { error: "Invalid 6-digit verification code from authenticator app." },
      { status: 400 }
    );
  }

  await prisma.user.update({
    where: { id: current.user.id },
    data: { mfaEnabled: true },
  });

  await setSessionCookie({
    ...current.session,
    mfaVerified: true,
  });

  await logAudit({
    adminId: current.user.role === "ADMIN" ? current.user.id : null,
    action: "MFA_ENABLED",
    entityType: "User",
    entityId: current.user.id,
    ipAddress: getClientIp(request.headers),
  });

  return NextResponse.json({ message: "Two-factor authentication enabled", mfaEnabled: true });
}
