import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({
      status: "ok",
      platform: "VERICORE DIGITAL BANKING",
      database: "connected",
      stripeIssuingConfigured: Boolean(
        process.env.STRIPE_SECRET_KEY?.startsWith("sk_") &&
          process.env.STRIPE_ISSUING_ENABLED === "true"
      ),
      resendConfigured: Boolean(process.env.RESEND_API_KEY?.startsWith("re_")),
      demoMode: process.env.NEXT_PUBLIC_DEMO_MODE !== "false",
    });
  } catch (err) {
    console.error("Health check error:", err);
    return NextResponse.json(
      { status: "error", database: "unreachable" },
      { status: 500 }
    );
  }
}
