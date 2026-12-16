import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  setSessionCookie,
  verifyPassword,
  verifyRequestOrigin,
} from "@/lib/auth";
import { loginSchema } from "@/lib/validators";
import { checkRateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/utils";
import { logAudit } from "@/lib/audit";

export async function POST(request: Request) {
  if (!verifyRequestOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  const ip = getClientIp(request.headers);
  const rl = checkRateLimit(`login:${ip}`, 15, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many login attempts. Please wait before retrying." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid email and password." },
        { status: 400 }
      );
    }

    const { email, password } = parsed.data;
    const user = await prisma.user.findUnique({
      where: { email },
      include: { customer: true },
    });

    if (
      !user ||
      user.isGuest ||
      !user.passwordHash ||
      !(await verifyPassword(password, user.passwordHash))
    ) {
      await logAudit({
        action: "LOGIN_FAILED",
        entityType: "User",
        entityId: email,
        ipAddress: ip,
      });
      return NextResponse.json(
        {
          error: user?.isGuest
            ? "This email was used for a card application without an account. Open an Account on /register with the same email to access your dashboard."
            : "Invalid email or password.",
        },
        { status: 401 }
      );
    }

    const requiresMfa = user.role === "ADMIN" && user.mfaEnabled;

    await setSessionCookie({
      userId: user.id,
      email: user.email,
      role: user.role,
      emailVerified: user.emailVerified,
      mfaVerified: !requiresMfa,
    });

    await logAudit({
      adminId: user.role === "ADMIN" ? user.id : null,
      action: requiresMfa ? "ADMIN_LOGIN_MFA_PENDING" : "USER_LOGIN_SUCCESS",
      entityType: "User",
      entityId: user.id,
      ipAddress: ip,
    });

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        emailVerified: user.emailVerified,
        mfaEnabled: user.mfaEnabled,
        customer: user.customer,
      },
      requiresMfa,
    });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Authentication failed" }, { status: 500 });
  }
}
