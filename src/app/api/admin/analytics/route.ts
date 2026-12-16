import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { AuthError, requireAdminUser } from "@/lib/auth";

export async function GET() {
  try {
    await requireAdminUser();

    const [totalCustomers, applications, issuedCards, replacementRequests, auditLogs] =
      await Promise.all([
        prisma.customer.count(),
        prisma.cardApplication.findMany({ orderBy: { submittedAt: "asc" } }),
        prisma.issuedCard.count(),
        prisma.cardReplacement.count(),
        prisma.auditLog.findMany({
          orderBy: { createdAt: "desc" },
          take: 100,
          include: { admin: { select: { email: true } } },
        }),
      ]);

    const stats = {
      totalCustomers,
      newApplications: applications.filter((a) => a.requestType === "NEW_CARD").length,
      pendingApplications: applications.filter(
        (a) =>
          a.status === "PENDING_REVIEW" ||
          a.status === "ADDITIONAL_INFO_REQUIRED" ||
          a.status === "ESCALATED"
      ).length,
      approvedApplications: applications.filter(
        (a) => a.status === "APPROVED" || a.status === "ISSUED"
      ).length,
      rejectedApplications: applications.filter((a) => a.status === "REJECTED").length,
      cardsIssued: issuedCards,
      replacementRequests,
    };

    return NextResponse.json({ stats, auditLogs });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to load admin analytics" }, { status: 500 });
  }
}
