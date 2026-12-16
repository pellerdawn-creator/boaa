import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";

export default async function AdminApplicationsPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string; q?: string }>;
}) {
  const { filter = "all", q = "" } = await searchParams;

  const applications = await prisma.cardApplication.findMany({
    orderBy: { submittedAt: "desc" },
    include: {
      customer: { include: { user: { select: { email: true } } } },
    },
  });

  const filtered = applications.filter((a) => {
    if (filter === "new" && a.requestType !== "NEW_CARD") return false;
    if (
      filter === "pending" &&
      a.status !== "PENDING_REVIEW" &&
      a.status !== "ADDITIONAL_INFO_REQUIRED" &&
      a.status !== "ESCALATED"
    )
      return false;
    if (filter === "approved" && a.status !== "APPROVED" && a.status !== "ISSUED")
      return false;
    if (filter === "rejected" && a.status !== "REJECTED") return false;

    if (q.trim()) {
      const term = q.trim().toLowerCase();
      if (
        !a.referenceNumber.toLowerCase().includes(term) &&
        !a.customer.fullName.toLowerCase().includes(term) &&
        !a.customer.user.email.toLowerCase().includes(term)
      )
        return false;
    }
    return true;
  });

  const titles: Record<string, string> = {
    all: "All Card Applications",
    new: "New Card Applications",
    pending: "Pending Review",
    approved: "Approved & Issued Applications",
    rejected: "Rejected Applications",
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#012169]">
            {titles[filter] ?? "Card Applications"}
          </h2>
          <p className="text-sm text-[#4A5568]">
            Showing {filtered.length} of {applications.length} card applications.
          </p>
        </div>

        <form className="flex items-center gap-2" method="GET">
          <input type="hidden" name="filter" value={filter} />
          <input
            name="q"
            defaultValue={q}
            placeholder="Search reference, name, email..."
            className="h-9 rounded-[4px] border border-[#B8C4D6] bg-white px-3 text-sm text-[#1A202C]"
          />
          <Button type="submit" size="sm" variant="navy">
            Search
          </Button>
        </form>
      </div>

      <Card className="shadow-none">
        <CardHeader className="border-b border-[#D9E1EC]">
          <CardTitle>Application Queue</CardTitle>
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
                {filtered.map((app) => (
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
