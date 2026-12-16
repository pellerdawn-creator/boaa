import Link from "next/link";
import { redirect } from "next/navigation";
import {
  CreditCard,
  Clock,
  ArrowLeftRight,
  ShieldCheck,
  ArrowRight,
  FilePlus2,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SecurityWarningBanner } from "@/components/security-warning-banner";
import { formatCurrencyCents, formatDate, formatMaskedCard } from "@/lib/utils";

export default async function CustomerDashboardPage() {
  const current = await getCurrentUser();
  if (!current) redirect("/login");

  const customer = current.user.customer;
  const [cards, applications, transactions] = customer
    ? await Promise.all([
        prisma.issuedCard.findMany({
          where: { customerId: customer.id },
          orderBy: { issuedAt: "desc" },
        }),
        prisma.cardApplication.findMany({
          where: { customerId: customer.id },
          orderBy: { submittedAt: "desc" },
        }),
        prisma.transaction.findMany({
          where: { customerId: customer.id },
          orderBy: { createdAt: "desc" },
          take: 5,
        }),
      ])
    : [[], [], []];

  const activeCardsCount = cards.filter((c) => c.cardStatus === "ACTIVE").length;
  const pendingAppsCount = applications.filter(
    (a) =>
      a.status === "PENDING_REVIEW" ||
      a.status === "ADDITIONAL_INFO_REQUIRED" ||
      a.status === "ESCALATED"
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#012169]">
            Welcome to VERICORE FINANCIAL
          </h2>
          <p className="text-sm text-[#4A5568]">
            {customer?.fullName ?? current.user.email} • Account {customer?.accountNumber ?? "—"}
          </p>
        </div>
        <Button variant="primary" asChild>
          <Link href="/dashboard/apply">
            <FilePlus2 className="h-4 w-4" />
            Apply for a Card
          </Link>
        </Button>
      </div>

      {/* Visible Security Warning Banner */}
      <SecurityWarningBanner compact />

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="shadow-none">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#4A5568]">
                Account Status
              </div>
              <div className="mt-2">
                <StatusBadge status={customer?.accountStatus ?? "PENDING_REVIEW"} />
              </div>
              <div className="mt-1.5 text-sm font-bold text-[#012169] font-mono">
                {formatCurrencyCents(customer?.balanceCents ?? 0)}
              </div>
            </div>
            <ShieldCheck className="h-7 w-7 text-[#012169]" />
          </CardContent>
        </Card>

        <Card className="shadow-none">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#4A5568]">
                Active Cards
              </div>
              <div className="mt-1 text-3xl font-bold text-[#012169]">
                {activeCardsCount}
              </div>
              <Link href="/dashboard/cards" className="text-xs font-bold text-[#0052C2] underline">
                Manage My Cards
              </Link>
            </div>
            <CreditCard className="h-7 w-7 text-[#E31837]" />
          </CardContent>
        </Card>

        <Card className="shadow-none">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#4A5568]">
                Pending Applications
              </div>
              <div className="mt-1 text-3xl font-bold text-[#012169]">
                {pendingAppsCount}
              </div>
              <Link href="/dashboard/apply" className="text-xs font-bold text-[#0052C2] underline">
                New Application
              </Link>
            </div>
            <Clock className="h-7 w-7 text-amber-700" />
          </CardContent>
        </Card>

        <Card className="shadow-none">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#4A5568]">
                Recent Transactions
              </div>
              <div className="mt-1 text-3xl font-bold text-[#012169]">
                {transactions.length}
              </div>
              <Link href="/dashboard/transactions" className="text-xs font-bold text-[#0052C2] underline">
                View All Activity
              </Link>
            </div>
            <ArrowLeftRight className="h-7 w-7 text-[#0052C2]" />
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Card Applications Summary */}
        <Card className="shadow-none">
          <CardHeader className="flex flex-row items-center justify-between border-b border-[#D9E1EC]">
            <CardTitle>Card Applications</CardTitle>
            <Link
              href="/dashboard/apply"
              className="text-xs font-bold text-[#0052C2] underline inline-flex items-center gap-1"
            >
              Apply <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            {applications.length === 0 ? (
              <div className="p-6 text-sm text-[#4A5568]">
                No card applications yet. Apply for a Virtual or Physical Debit Card anytime.
              </div>
            ) : (
              <div className="divide-y divide-[#D9E1EC]">
                {applications.slice(0, 5).map((app) => (
                  <div key={app.id} className="p-4 flex items-center justify-between gap-3 text-sm">
                    <div>
                      <div className="font-mono font-bold text-[#012169]">
                        {app.referenceNumber}
                      </div>
                      <div className="text-xs text-[#4A5568]">
                        {app.cardType.replaceAll("_", " ")} • {formatDate(app.submittedAt)}
                      </div>
                    </div>
                    <StatusBadge status={app.status} />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Transactions */}
        <Card className="shadow-none">
          <CardHeader className="flex flex-row items-center justify-between border-b border-[#D9E1EC]">
            <CardTitle>Recent Transactions</CardTitle>
            <Link
              href="/dashboard/transactions"
              className="text-xs font-bold text-[#0052C2] underline inline-flex items-center gap-1"
            >
              View All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            {transactions.length === 0 ? (
              <div className="p-6 text-sm text-[#4A5568]">No recent transactions.</div>
            ) : (
              <div className="divide-y divide-[#D9E1EC]">
                {transactions.map((tx) => (
                  <div key={tx.id} className="p-4 flex items-center justify-between gap-3 text-sm">
                    <div className="min-w-0">
                      <div className="font-bold text-[#1A202C] truncate">{tx.merchant}</div>
                      <div className="text-xs text-[#4A5568]">
                        {tx.category} • {formatDate(tx.createdAt)}
                      </div>
                    </div>
                    <div
                      className={`font-mono font-bold whitespace-nowrap ${
                        tx.type === "CREDIT" ? "text-emerald-700" : "text-[#012169]"
                      }`}
                    >
                      {tx.type === "CREDIT" ? "+" : "-"}
                      {formatCurrencyCents(tx.amountCents)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Masked Active Cards Preview */}
      {cards.length > 0 && (
        <Card className="shadow-none">
          <CardHeader className="flex flex-row items-center justify-between border-b border-[#D9E1EC]">
            <CardTitle>My Issued Cards</CardTitle>
            <Link href="/dashboard/cards" className="text-xs font-bold text-[#0052C2] underline">
              Manage Cards &amp; Freeze Controls →
            </Link>
          </CardHeader>
          <CardContent className="p-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {cards.map((card) => (
              <div
                key={card.id}
                className="rounded-[8px] border border-[#D9E1EC] bg-[#F7F9FC] p-4 space-y-2 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold uppercase text-[#012169]">
                    {card.cardType.replaceAll("_", " ")}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {card.isDemo && (
                      <span className="rounded bg-[#012169] px-1.5 py-0.5 text-[9px] font-bold text-white">
                        DEMO
                      </span>
                    )}
                    <StatusBadge status={card.cardStatus} />
                  </div>
                </div>
                <div className="font-mono text-sm font-bold text-[#1A202C]">
                  {formatMaskedCard(card.cardBrand, card.lastFour)}
                </div>
                <div className="flex justify-between text-[#4A5568]">
                  <span>{card.cardholderName}</span>
                  <span className="font-mono">
                    Exp {String(card.expiryMonth).padStart(2, "0")}/{card.expiryYear}
                  </span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
