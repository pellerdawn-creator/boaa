import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDateTime } from "@/lib/utils";

export default async function AdminSecurityAlertsPage() {
  const flaggedApps = await prisma.cardApplication.findMany({
    where: {
      OR: [
        { riskLevel: { in: ["MEDIUM", "HIGH", "CRITICAL"] } },
        { status: "ESCALATED" },
      ],
    },
    orderBy: { submittedAt: "desc" },
    include: {
      customer: { include: { user: { select: { email: true } } } },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#012169]">Security Alerts</h2>
        <p className="text-sm text-[#4A5568]">
          Applications flagged for suspected unauthorized activity, unverified email, or elevated fraud risk.
        </p>
      </div>

      <Card className="shadow-none">
        <CardHeader className="border-b border-[#D9E1EC]">
          <CardTitle className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-[#E31837]" />
            Active Fraud &amp; Security Alerts ({flaggedApps.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-[#D9E1EC]">
            {flaggedApps.map((app) => (
              <div
                key={app.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1 text-sm">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="font-mono font-bold text-[#012169]">
                      {app.referenceNumber}
                    </span>
                    <StatusBadge status={app.riskLevel} />
                    <StatusBadge status={app.status} />
                  </div>
                  <div className="font-bold text-[#1A202C]">
                    {app.customer.fullName} ({app.customer.user.email})
                  </div>
                  <p className="text-xs text-[#4A5568]">
                    {app.riskNotes ?? "Elevated risk indicator."} • Submitted{" "}
                    {formatDateTime(app.submittedAt)}
                  </p>
                </div>

                <Button size="sm" variant="primary" asChild>
                  <Link href={`/admin/applications/${app.id}`}>Investigate</Link>
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
