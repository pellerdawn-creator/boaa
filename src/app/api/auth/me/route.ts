import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const current = await getCurrentUser();
  if (!current) {
    return NextResponse.json({ user: null }, { status: 200 });
  }

  return NextResponse.json({
    user: {
      id: current.user.id,
      email: current.user.email,
      role: current.user.role,
      emailVerified: current.user.emailVerified,
      mfaEnabled: current.user.mfaEnabled,
      mfaVerified: current.session.mfaVerified,
      customer: current.user.customer,
      createdAt: current.user.createdAt,
    },
  });
}
