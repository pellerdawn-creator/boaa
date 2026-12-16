"use client";

import { useEffect, useState } from "react";
import { ShieldCheck, CheckCircle2, Loader2, Lock } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { SecurityWarningBanner } from "@/components/security-warning-banner";

const SECURITY_RULES = [
  "VERICORE FINANCIAL will never ask you to disclose your card PIN or CVV through email, telephone, or social media.",
  "Never share your OTP with another person.",
  "Only access your account through our official website.",
  "Do not click suspicious links claiming to offer card activation or account verification.",
  "Report lost or stolen cards immediately.",
  "Contact customer support if you notice suspicious account activity.",
  "Never allow anyone to remotely access your banking device.",
];

export default function DashboardSecurityCenterPage() {
  const [mfaEnabled, setMfaEnabled] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/auth/mfa/setup")
      .then((r) => r.json())
      .then((data) => {
        setMfaEnabled(Boolean(data.mfaEnabled));
        setQrDataUrl(data.qrDataUrl || null);
        setSecret(data.secret || null);
      })
      .finally(() => setLoading(false));
  }, []);

  async function enableMfa(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    const res = await fetch("/api/auth/mfa/setup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
    });
    const data = await res.json();
    if (res.ok) {
      setMfaEnabled(true);
      setMsg("Two-Factor Authentication enabled on your account.");
    } else {
      setMsg(data.error || "Invalid verification code.");
    }
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#012169]">
          Your Security Is Our Priority.
        </h2>
        <p className="text-sm text-[#4A5568]">
          Protecting your financial information is central to everything we do. Learn how to keep your account and payment cards secure.
        </p>
      </div>

      <SecurityWarningBanner compact />

      <Card className="shadow-none">
        <CardHeader className="border-b border-[#D9E1EC]">
          <CardTitle>7 VERICORE Digital Banking Security Rules</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <ol className="space-y-2.5 text-sm text-[#1A202C]">
            {SECURITY_RULES.map((r, i) => (
              <li
                key={r}
                className="flex items-start gap-3 rounded-[4px] border border-[#D9E1EC] bg-[#F7F9FC] p-3"
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#012169] text-[11px] font-bold text-white">
                  {i + 1}
                </span>
                <span>{r}</span>
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>

      <Card className="shadow-none">
        <CardHeader className="border-b border-[#D9E1EC]">
          <CardTitle className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[#0052C2]" />
            Two-Factor Authentication (TOTP)
          </CardTitle>
          <CardDescription>
            Protect your digital banking login with Google Authenticator or Authy.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-6 space-y-5">
          {loading ? (
            <Loader2 className="h-6 w-6 animate-spin text-[#0052C2]" />
          ) : mfaEnabled ? (
            <div className="flex items-center gap-3 rounded-[4px] border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-900">
              <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0" />
              <span>Multi-Factor Authentication is currently active on your account.</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 items-center">
              {qrDataUrl && (
                <div className="flex flex-col items-center rounded-[4px] border border-[#D9E1EC] bg-[#F7F9FC] p-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={qrDataUrl} alt="MFA QR Code" className="h-40 w-40 rounded" />
                  <div className="mt-2 text-[11px] font-mono text-[#4A5568] break-all text-center">
                    Secret: {secret}
                  </div>
                </div>
              )}

              <form onSubmit={enableMfa} className="space-y-4">
                {msg && (
                  <div className="rounded-[4px] border border-[#B8C4D6] bg-[#F7F9FC] p-3 text-xs text-[#012169]">
                    {msg}
                  </div>
                )}
                <div className="space-y-1.5">
                  <Label htmlFor="totp-enable">Enter 6-Digit Authenticator Code</Label>
                  <Input
                    id="totp-enable"
                    maxLength={6}
                    inputMode="numeric"
                    placeholder="123456"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    required
                  />
                </div>
                <Button type="submit" variant="primary" className="w-full">
                  Activate Two-Factor Authentication
                </Button>
              </form>
            </div>
          )}

          <div className="rounded-[4px] border border-[#D9E1EC] bg-[#F7F9FC] p-4 text-xs text-[#4A5568] flex items-start gap-2.5">
            <Lock className="h-4 w-4 text-[#0052C2] shrink-0 mt-0.5" />
            <span>
              Sessions use HttpOnly SameSite=Lax JWT cookies and bcrypt-12 password hashing.
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
