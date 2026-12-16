import Link from "next/link";
import { Lock, ShieldCheck, CheckCircle2 } from "lucide-react";
import { PublicNavbar } from "@/components/public-navbar";
import { PublicFooter } from "@/components/public-footer";
import { SecurityWarningBanner } from "@/components/security-warning-banner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const SECURITY_RULES = [
  "VERICORE FINANCIAL will never ask you to disclose your card PIN or CVV through email, telephone, or social media.",
  "Never share your OTP with another person.",
  "Only access your account through our official website.",
  "Do not click suspicious links claiming to offer card activation or account verification.",
  "Report lost or stolen cards immediately.",
  "Contact customer support if you notice suspicious account activity.",
  "Never allow anyone to remotely access your banking device.",
];

export default function SecurityCenterPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9FC]">
      <PublicNavbar />

      <div className="bg-[#012169] text-white border-b border-[#D9E1EC]">
        <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
          <div className="text-xs font-bold uppercase tracking-wider text-[#D9E1EC]">
            VERICORE Security Center
          </div>
          <h1 className="mt-1 text-3xl sm:text-4xl font-bold text-white">
            Your Security Is Our Priority.
          </h1>
          <p className="mt-2 text-base text-[#EEF2F7] max-w-2xl">
            Protecting your financial information is central to everything we do. Learn how to keep your account and payment cards secure.
          </p>
        </div>
      </div>

      <main className="flex-1 mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 space-y-6">
        <SecurityWarningBanner />

        <Card className="overflow-hidden">
          <div className="h-1.5 w-full bg-[#E31837]" />
          <CardContent className="p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-5 w-5 text-[#E31837]" />
              <h2 className="text-xl font-bold text-[#012169]">
                7 Essential Digital Banking Security Rules
              </h2>
            </div>

            <ol className="space-y-3">
              {SECURITY_RULES.map((rule, idx) => (
                <li
                  key={rule}
                  className="flex items-start gap-3.5 rounded-[4px] border border-[#D9E1EC] bg-[#F7F9FC] p-4 text-sm text-[#1A202C]"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#012169] text-xs font-bold text-white">
                    {idx + 1}
                  </span>
                  <span className="leading-relaxed">{rule}</span>
                </li>
              ))}
            </ol>

            <div className="rounded-[4px] border border-[#D9E1EC] bg-[#EEF2F7] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-2.5 text-xs text-[#4A5568]">
                <Lock className="h-4 w-4 text-[#012169] shrink-0 mt-0.5" />
                <span>
                  Need to freeze a card or report unauthorized activity? Access your card controls immediately from your dashboard.
                </span>
              </div>
              <div className="flex gap-2 shrink-0">
                <Button variant="primary" size="sm" asChild>
                  <Link href="/dashboard/cards">Manage My Cards</Link>
                </Button>
                <Button variant="outline" size="sm" asChild>
                  <Link href="/#apply-card">Request Replacement</Link>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Card className="shadow-none">
            <CardContent className="p-5 pt-5 space-y-2 text-xs text-[#4A5568]">
              <div className="flex items-center gap-2 text-sm font-bold text-[#012169]">
                <CheckCircle2 className="h-4 w-4 text-[#0052C2]" />
                Zero CVV &amp; PIN Disclosure Policy
              </div>
              <p className="leading-relaxed">
                Neither VERICORE customer support nor banking operations administrators can ever view your card PIN, CVV, or full card digits inside our systems.
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-none">
            <CardContent className="p-5 pt-5 space-y-2 text-xs text-[#4A5568]">
              <div className="flex items-center gap-2 text-sm font-bold text-[#012169]">
                <CheckCircle2 className="h-4 w-4 text-[#0052C2]" />
                Lost or Stolen Card Response
              </div>
              <p className="leading-relaxed">
                Reporting a lost or stolen card blocks the card immediately through our authorized issuer and creates a replacement request for rapid review.
              </p>
            </CardContent>
          </Card>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
