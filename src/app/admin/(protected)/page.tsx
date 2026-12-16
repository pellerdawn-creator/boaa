import Link from "next/link";
import {
  Users,
  FilePlus2,
  Clock,
  CheckCircle2,
  XCircle,
  CreditCard,
  RefreshCw,
  ArrowRight,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";

export default async function AdminOverviewPage() {
  const [totalCustomers, applications, cardsIssued, replacementRequests] =
    await Promise.all([
      prisma.customer.count(),
      prisma.cardApplication.findMany({
        orderBy: { submittedAt: "desc" },
        include: {
          customer: { include: { user: { select: { email: true } } } },
        },
      }),
      prisma.issuedCard.count(),
      prisma.cardReplacement.count(),
    ]);

  const newApplications = applications.filter((a) => a.requestType === "NEW_CARD").length;
  const pendingApplications = applications.filter(
    (a) =>
      a.status === "PENDING_REVIEW" ||
      a.status === "ADDITIONAL_INFO_REQUIRED" ||
      a.status === "ESCALATED"
  ).length;
  const approvedApplications = applications.filter(
    (a) => a.status === "APPROVED" || a.status === "ISSUED"
  ).length;
  const rejectedApplications = applications.filter((a) => a.status === "REJECTED").length;

  const cards = [
    { label: "Total Customers", value: totalCustomers, icon: Users, color: "bg-[#EEF2F7] text-[#012169]" },
    { label: "New Applications", value: newApplications, icon: FilePlus2, color: "bg-[#EEF2F7] text-[#0052C2]" },
    { label: "Pending Applications", value: pendingApplications, icon: Clock, color: "bg-amber-50 text-amber-800" },
    { label: "Approved Applications", value: approvedApplications, icon: CheckCircle2, color: "bg-emerald-50 text-emerald-800" },
    { label: "Rejected Applications", value: rejectedApplications, icon: XCircle, color: "bg-[#FDECEC] text-[#D92D20]" },
    { label: "Cards Issued", value: cardsIssued, icon: CreditCard, color: "bg-[#EEF2F7] text-[#012169]" },
    { label: "Replacement Requests", value: replacementRequests, icon: RefreshCw, color: "bg-orange-50 text-orange-800" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#012169]">Operations Overview</h2>
          <p className="text-sm text-[#4A5568]">
            Digital banking customer onboarding, card applications, issuance queue, and replacement controls.
          </p>
        </div>
        <Button variant="primary" asChild>
          <Link href="/admin/applications?filter=pending">
            Review Pending Queue ({pendingApplications})
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>

      {/* 7 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <Card key={c.label} className="shadow-none">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#4A5568]">
                  {c.label}
                </div>
                <div className="mt-1 text-3xl font-bold text-[#012169]">{c.value}</div>
              </div>
              <div className={`flex h-10 w-10 items-center justify-center rounded-[4px] ${c.color}`}>
                <c.icon className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Applications Table */}
      <Card className="shadow-none">
        <CardHeader className="border-b border-[#D9E1EC] flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent Applications</CardTitle>
            <p className="text-xs text-[#4A5568] mt-1">
              Open an application to review customer identity, issue cards via authorized issuer, or request info.
            </p>
          </div>
          <Link
            href="/admin/applications"
            className="text-xs font-bold text-[#0052C2] underline"
          >
            View All Applications →
          </Link>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F7F9FC] text-xs font-bold uppercase tracking-wider text-[#4A5568] border-b border-[#D9E1EC]">
                <tr>
                  <th className="px-4 py-3">Application Reference</th>
                  <th className="px-4 py-3">Customer Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Requested Card</th>
                  <th className="px-4 py-3">Application Date</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D9E1EC]">
                {applications.slice(0, 8).map((app) => (
                  <tr key={app.id} className="hover:bg-[#F7F9FC]">
                    <td className="px-4 py-3 font-mono font-bold text-[#012169]">
                      {app.referenceNumber}
                    </td>
                    <td className="px-4 py-3 font-bold text-[#1A202C]">
                      {app.customer.fullName}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#4A5568]">
                      {app.customer.user.email}
                    </td>
                    <td className="px-4 py-3 text-xs font-mono text-[#4A5568] whitespace-nowrap">
                      {app.customer.phone}
                    </td>
                    <td className="px-4 py-3 text-xs font-bold text-[#012169]">
                      {app.cardType.replaceAll("_", " ")}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#4A5568] whitespace-nowrap">
                      {formatDate(app.submittedAt)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={app.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button size="sm" variant="navy" asChild>
                        <Link href={`/admin/applications/${app.id}`}>Review</Link>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
