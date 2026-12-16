import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { formatDateTime, formatMaskedCard } from "@/lib/utils";
import { Lock } from "lucide-react";

export default async function AdminIssuedCardsPage() {
  const cards = await prisma.issuedCard.findMany({
    orderBy: { issuedAt: "desc" },
    include: {
      customer: { include: { user: { select: { email: true } } } },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#012169]">Issued Cards</h2>
        <p className="text-sm text-[#4A5568]">
          Safe masked card metadata managed via authorized card issuer integration.
        </p>
      </div>

      <div className="rounded-[4px] border border-[#D9E1EC] bg-[#EEF2F7] p-3.5 text-xs text-[#4A5568] flex items-center gap-2">
        <Lock className="h-4 w-4 text-[#012169] shrink-0" />
        <span>
          CVVs, PINs, and full PANs are strictly excluded from administrator views and database tables.
        </span>
      </div>

      <Card className="shadow-none">
        <CardHeader className="border-b border-[#D9E1EC]">
          <CardTitle>Issued Cards Registry ({cards.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F7F9FC] text-xs font-bold uppercase tracking-wider text-[#4A5568] border-b border-[#D9E1EC]">
                <tr>
                  <th className="px-4 py-3">Issuer Card Ref</th>
                  <th className="px-4 py-3">Cardholder</th>
                  <th className="px-4 py-3">Network &amp; Masked Number</th>
                  <th className="px-4 py-3">Last Four</th>
                  <th className="px-4 py-3">Expiry</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Issuance Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D9E1EC]">
                {cards.map((c) => (
                  <tr key={c.id} className="hover:bg-[#F7F9FC]">
                    <td className="px-4 py-3 font-mono text-xs text-[#012169]">
                      {c.issuerCardReference}
                      {c.isDemo && (
                        <span className="ml-2 rounded bg-[#012169] px-1.5 py-0.5 text-[9px] font-bold text-white">
                          DEMO
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-[#1A202C]">{c.cardholderName}</div>
                      <div className="text-xs text-[#4A5568]">{c.customer.user.email}</div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs font-bold text-[#012169]">
                      {formatMaskedCard(c.cardBrand, c.lastFour)}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">{c.lastFour}</td>
                    <td className="px-4 py-3 font-mono text-xs">
                      {String(c.expiryMonth).padStart(2, "0")}/{c.expiryYear}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={c.cardStatus} />
                    </td>
                    <td className="px-4 py-3 text-xs text-[#4A5568] whitespace-nowrap">
                      {formatDateTime(c.issuedAt)}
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
