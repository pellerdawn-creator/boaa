import { NextResponse } from "next/server";
import { getCurrentUser, setSessionCookie, verifyRequestOrigin } from "@/lib/auth";
import { verifyTotpCode } from "@/lib/totp";
import { mfaVerifySchema } from "@/lib/validators";
import { checkRateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/utils";
import { logAudit } from "@/lib/audit";

export async function POST(request: Request) {
  if (!verifyRequestOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  const ip = getClientIp(request.headers);
  const rl = checkRateLimit(`mfa:${ip}`, 10, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many MFA attempts. Try again later." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  try {
    const current = await getCurrentUser();
    if (!current) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = mfaVerifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid 6-digit code" },
        { status: 400 }
      );
    }

    const secret = current.user.mfaSecret;
    if (!secret) {
      return NextResponse.json({ error: "MFA is not configured for this account" }, { status: 400 });
    }

    const isValid = verifyTotpCode(secret, parsed.data.code);
    if (!isValid) {
      await logAudit({
        adminId: current.user.id,
        action: "ADMIN_MFA_FAILED",
        entityType: "User",
        entityId: current.user.id,
        ipAddress: ip,
      });
      return NextResponse.json(
        { error: "Invalid or expired 6-digit authenticator code." },
        { status: 401 }
      );
    }

    await setSessionCookie({
      ...current.session,
      mfaVerified: true,
    });

    await logAudit({
      adminId: current.user.id,
      action: "ADMIN_MFA_VERIFIED",
      entityType: "User",
      entityId: current.user.id,
      ipAddress: ip,
    });

    return NextResponse.json({ message: "MFA verified", mfaVerified: true });
  } catch (err) {
    console.error("MFA verify error:", err);
    return NextResponse.json({ error: "MFA verification failed" }, { status: 500 });
  }
}
