import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { AdminReplacementActions } from "@/components/admin-replacement-actions";
import { formatDateTime, formatMaskedCard } from "@/lib/utils";

export default async function AdminReplacementsPage() {
  const replacements = await prisma.cardReplacement.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      customer: { include: { user: { select: { email: true } } } },
      previousCard: true,
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#012169]">Replacement Requests</h2>
        <p className="text-sm text-[#4A5568]">
          Verify customer identity, block previous cards via issuer, and approve replacement card issuance.
        </p>
      </div>

      <Card className="shadow-none">
        <CardHeader className="border-b border-[#D9E1EC]">
          <CardTitle>Replacement Queue ({replacements.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {replacements.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#4A5568]">
              No card replacement requests yet.
            </div>
          ) : (
            <div className="divide-y divide-[#D9E1EC]">
              {replacements.map((rep) => (
                <div
                  key={rep.id}
                  className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1 text-sm">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="font-bold text-[#012169]">{rep.customer.fullName}</span>
                      <span className="font-mono text-xs text-[#4A5568]">
                        ({rep.customer.user.email})
                      </span>
                      <StatusBadge status={rep.status} />
                    </div>
                    <div className="text-xs text-[#4A5568]">
                      Previous Card:{" "}
                      <strong className="font-mono text-[#1A202C]">
                        {formatMaskedCard(
                          rep.previousCard.cardBrand,
                          rep.previousCard.lastFour
                        )}
                      </strong>{" "}
                      • Reason: <strong>{rep.reason.replaceAll("_", " ")}</strong> • Requested{" "}
                      {formatDateTime(rep.createdAt)}
                    </div>
                    {rep.reviewNote && (
                      <div className="text-xs text-[#4A5568] italic">
                        Note: {rep.reviewNote}
                      </div>
                    )}
                  </div>

                  {rep.status !== "ISSUED" && rep.status !== "REJECTED" && (
                    <AdminReplacementActions replacementId={rep.id} />
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
