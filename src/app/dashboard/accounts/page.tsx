import Link from "next/link";
import { redirect } from "next/navigation";
import { Wallet, ShieldCheck } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrencyCents, formatDate } from "@/lib/utils";

export default async function MyAccountsPage() {
  const current = await getCurrentUser();
  if (!current) redirect("/login");
  const c = current.user.customer;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#012169]">My Accounts</h2>
        <p className="text-sm text-[#4A5568]">
          Digital checking account summary, identity standing, and demo balance overview.
        </p>
      </div>

      <Card className="overflow-hidden">
        <div className="h-1.5 w-full bg-[#E31837]" />
        <CardHeader className="border-b border-[#D9E1EC] flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Wallet className="h-5 w-5 text-[#012169]" />
            VERICORE Digital Checking Account
          </CardTitle>
          <div className="flex items-center gap-2">
            <span className="rounded bg-[#012169] px-2 py-0.5 text-[10px] font-bold text-white">
              DEMO
            </span>
            <StatusBadge status={c?.accountStatus ?? "PENDING_REVIEW"} />
          </div>
        </CardHeader>
        <CardContent className="p-6 space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-[4px] border border-[#D9E1EC] bg-[#F7F9FC] p-4">
              <div className="text-xs font-bold uppercase text-[#4A5568]">
                Available Demo Balance
              </div>
              <div className="mt-1 text-2xl font-bold font-mono text-[#012169]">
                {formatCurrencyCents(c?.balanceCents ?? 0)}
              </div>
            </div>
            <div className="rounded-[4px] border border-[#D9E1EC] bg-[#F7F9FC] p-4">
              <div className="text-xs font-bold uppercase text-[#4A5568]">Account Number</div>
              <div className="mt-1 text-lg font-bold font-mono text-[#1A202C]">
                {c?.accountNumber ?? "—"}
              </div>
            </div>
            <div className="rounded-[4px] border border-[#D9E1EC] bg-[#F7F9FC] p-4">
              <div className="text-xs font-bold uppercase text-[#4A5568]">
                Identity Verification
              </div>
              <div className="mt-1.5">
                <StatusBadge status={c?.identityVerificationStatus ?? "PENDING"} />
              </div>
            </div>
          </div>

          <div className="rounded-[4px] border border-[#D9E1EC] p-4 text-xs text-[#4A5568] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#0052C2]" />
              Account opened on {formatDate(c?.createdAt)} • Holder: {c?.fullName}
            </span>
            <div className="flex gap-2">
              <Button size="sm" variant="primary" asChild>
                <Link href="/dashboard/apply">Apply for a Card</Link>
              </Button>
              <Button size="sm" variant="outline" asChild>
                <Link href="/dashboard/transactions">Transactions</Link>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
