import { NextResponse } from "next/server";
import { clearSessionCookie, getSession, verifyRequestOrigin } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { getClientIp } from "@/lib/utils";

export async function POST(request: Request) {
  if (!verifyRequestOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  const session = await getSession();
  await clearSessionCookie();
  if (session) {
    await logAudit({
      adminId: session.role === "ADMIN" ? session.userId : null,
      action: "USER_LOGOUT",
      entityType: "User",
      entityId: session.userId,
      ipAddress: getClientIp(request.headers),
    });
  }
  return NextResponse.json({ message: "Signed out successfully" });
}
