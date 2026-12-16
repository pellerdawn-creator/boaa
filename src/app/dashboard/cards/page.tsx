import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CustomerCardsManager } from "@/components/customer-cards-manager";
import { SecurityWarningBanner } from "@/components/security-warning-banner";
import { Button } from "@/components/ui/button";

export default async function MyCardsPage() {
  const current = await getCurrentUser();
  if (!current) redirect("/login");

  const cards = current.user.customer
    ? await prisma.issuedCard.findMany({
        where: { customerId: current.user.customer.id },
        orderBy: { issuedAt: "desc" },
      })
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#012169]">My Cards</h2>
          <p className="text-sm text-[#4A5568]">
            View masked debit and virtual cards, manage freeze controls, check delivery status, or report lost/stolen cards.
          </p>
        </div>
        <Button variant="primary" asChild>
          <Link href="/dashboard/apply">Apply for a Card</Link>
        </Button>
      </div>

      <SecurityWarningBanner compact />

      <CustomerCardsManager
        initialCards={cards.map((c) => ({
          ...c,
          issuedAt: c.issuedAt.toISOString(),
        }))}
      />
    </div>
  );
}
