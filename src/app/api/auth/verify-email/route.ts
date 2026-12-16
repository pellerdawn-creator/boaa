import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession, setSessionCookie } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { getClientIp } from "@/lib/utils";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const token = typeof body?.token === "string" ? body.token.trim() : "";

    if (!token) {
      return NextResponse.json({ error: "Verification token is required" }, { status: 400 });
    }

    const user = await prisma.user.findFirst({
      where: { emailVerifyToken: token },
      include: { customer: true },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Invalid or expired email verification token." },
        { status: 400 }
      );
    }

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerified: true,
        emailVerifiedAt: new Date(),
        emailVerifyToken: null,
      },
    });

    const currentSession = await getSession();
    if (currentSession && currentSession.userId === user.id) {
      await setSessionCookie({
        ...currentSession,
        emailVerified: true,
      });
    }

    await logAudit({
      action: "EMAIL_VERIFIED",
      entityType: "User",
      entityId: user.id,
      ipAddress: getClientIp(request.headers),
    });

    return NextResponse.json({
      message: "Business email ownership verified successfully.",
      emailVerified: updated.emailVerified,
    });
  } catch (err) {
    console.error("Verify email error:", err);
    return NextResponse.json({ error: "Email verification failed" }, { status: 500 });
  }
}
