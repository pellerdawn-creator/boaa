import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { formatCurrencyCents, formatDate } from "@/lib/utils";

export default async function AdminCustomersPage() {
  const customers = await prisma.customer.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { email: true, emailVerified: true } },
      _count: { select: { cardApplications: true, issuedCards: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#012169]">Customers</h2>
        <p className="text-sm text-[#4A5568]">
          Digital banking account holders, KYC identity status, and issued card counts.
        </p>
      </div>

      <Card className="shadow-none">
        <CardHeader className="border-b border-[#D9E1EC]">
          <CardTitle>Customer Directory ({customers.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F7F9FC] text-xs font-bold uppercase tracking-wider text-[#4A5568] border-b border-[#D9E1EC]">
                <tr>
                  <th className="px-4 py-3">Account No.</th>
                  <th className="px-4 py-3">Customer Name</th>
                  <th className="px-4 py-3">Email &amp; Phone</th>
                  <th className="px-4 py-3">Country</th>
                  <th className="px-4 py-3">Identity</th>
                  <th className="px-4 py-3">Account Status</th>
                  <th className="px-4 py-3">Demo Balance</th>
                  <th className="px-4 py-3">Cards / Apps</th>
                  <th className="px-4 py-3">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D9E1EC]">
                {customers.map((c) => (
                  <tr key={c.id} className="hover:bg-[#F7F9FC]">
                    <td className="px-4 py-3 font-mono font-bold text-[#012169]">
                      {c.accountNumber}
                    </td>
                    <td className="px-4 py-3 font-bold text-[#1A202C]">{c.fullName}</td>
                    <td className="px-4 py-3 text-xs text-[#4A5568]">
                      <div>{c.user.email}</div>
                      <div className="font-mono">{c.phone}</div>
                    </td>
                    <td className="px-4 py-3 text-xs">{c.country}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={c.identityVerificationStatus} />
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={c.accountStatus} />
                    </td>
                    <td className="px-4 py-3 font-mono text-xs font-bold text-[#012169]">
                      {formatCurrencyCents(c.balanceCents)}
                    </td>
                    <td className="px-4 py-3 text-xs font-mono">
                      {c._count.issuedCards} / {c._count.cardApplications}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#4A5568] whitespace-nowrap">
                      {formatDate(c.createdAt)}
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
