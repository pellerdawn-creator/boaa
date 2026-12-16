import { ShieldCheck, Database, Lock, CreditCard } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getCurrentUser } from "@/lib/auth";

export default async function AdminSettingsPage() {
  const current = await getCurrentUser();
  const issuingLive = Boolean(
    process.env.STRIPE_SECRET_KEY?.startsWith("sk_") &&
      process.env.STRIPE_ISSUING_ENABLED === "true"
  );
  const resendReady = Boolean(process.env.RESEND_API_KEY?.startsWith("re_"));

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#012169]">Settings</h2>
        <p className="text-sm text-[#4A5568]">
          Administrator MFA status, authorized card issuer configuration, and data security controls.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card className="shadow-none">
          <CardHeader className="border-b border-[#D9E1EC]">
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#0052C2]" />
              Administrator MFA &amp; Session
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-[#4A5568]">Officer Email</span>
              <span className="font-mono font-bold text-[#012169]">{current?.user.email}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#4A5568]">TOTP MFA Status</span>
              <span className="font-bold text-emerald-700">
                {current?.user.mfaEnabled ? "ENFORCED & VERIFIED" : "DISABLED"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#4A5568]">Session Security</span>
              <span className="font-mono text-xs">HttpOnly JWT (HS256)</span>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-none">
          <CardHeader className="border-b border-[#D9E1EC]">
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-[#E31837]" />
              Authorized Issuer &amp; Email Service
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-[#4A5568]">Card Issuance Provider</span>
              <span className="font-bold text-[#012169]">
                {issuingLive ? "Stripe Issuing Active" : "Authorized Demo Issuer"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#4A5568]">Resend Email Service</span>
              <span className="font-bold text-[#012169]">
                {resendReady ? "Live Resend API Active" : "Sandbox Database Logger"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#4A5568]">Raw PAN / CVV / PIN Storage</span>
              <span className="font-bold text-emerald-700">PROHIBITED (0 Fields)</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-none">
        <CardHeader className="border-b border-[#D9E1EC]">
          <CardTitle className="flex items-center gap-2">
            <Database className="h-4 w-4 text-[#0052C2]" />
            Cardholder Data Protection Policy
          </CardTitle>
          <CardDescription>
            PostgreSQL digital banking retention &amp; PCI-DSS safeguard architecture
          </CardDescription>
        </CardHeader>
        <CardContent className="p-6 space-y-3 text-sm text-[#4A5568]">
          <p className="flex items-start gap-2">
            <Lock className="h-4 w-4 text-[#012169] shrink-0 mt-0.5" />
            <span>
              <strong className="text-[#012169]">Zero Sensitive Credential Exposure:</strong>{" "}
              VERICORE FINANCIAL never collects, stores, or exposes full card numbers, CVVs, or PINs to administrators or in customer emails. Card credentials are managed exclusively by the authorized card issuer.
            </span>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
