import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { formatCurrencyCents, formatDateTime, formatMaskedCard } from "@/lib/utils";

export default async function TransactionsPage() {
  const current = await getCurrentUser();
  if (!current) redirect("/login");

  const transactions = current.user.customer
    ? await prisma.transaction.findMany({
        where: { customerId: current.user.customer.id },
        include: { card: true },
        orderBy: { createdAt: "desc" },
      })
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#012169]">Transactions</h2>
        <p className="text-sm text-[#4A5568]">
          Digital account and card transaction ledger (Demo records labeled DEMO).
        </p>
      </div>

      <Card className="shadow-none">
        <CardHeader className="border-b border-[#D9E1EC]">
          <CardTitle>Transaction History ({transactions.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {transactions.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#4A5568]">
              No transactions recorded yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F7F9FC] text-xs font-bold uppercase tracking-wider text-[#4A5568] border-b border-[#D9E1EC]">
                  <tr>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Reference</th>
                    <th className="px-4 py-3">Description / Merchant</th>
                    <th className="px-4 py-3">Card</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D9E1EC]">
                  {transactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-[#F7F9FC]">
                      <td className="px-4 py-3 text-xs text-[#4A5568] whitespace-nowrap">
                        {formatDateTime(tx.createdAt)}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-[#012169]">
                        {tx.reference}
                      </td>
                      <td className="px-4 py-3 font-bold text-[#1A202C]">
                        {tx.merchant}
                        {tx.isDemo && (
                          <span className="ml-2 rounded bg-[#012169] px-1.5 py-0.5 text-[9px] font-bold text-white">
                            DEMO
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-[#4A5568]">
                        {tx.card
                          ? formatMaskedCard(tx.card.cardBrand, tx.card.lastFour)
                          : "Account"}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={tx.status} />
                      </td>
                      <td
                        className={`px-4 py-3 text-right font-mono font-bold whitespace-nowrap ${
                          tx.type === "CREDIT" ? "text-emerald-700" : "text-[#012169]"
                        }`}
                      >
                        {tx.type === "CREDIT" ? "+" : "-"}
                        {formatCurrencyCents(tx.amountCents)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
