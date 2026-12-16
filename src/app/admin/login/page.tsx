"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, KeyRound, Loader2, ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";

async function computeDemoTotp(base32Secret: string): Promise<string> {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const clean = base32Secret.toUpperCase().replace(/[^A-Z2-7]/g, "");
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];
  for (const ch of clean) {
    const idx = alphabet.indexOf(ch);
    if (idx === -1) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  const keyData = new Uint8Array(bytes);
  const step = Math.floor(Date.now() / 1000 / 30);
  const counter = new ArrayBuffer(8);
  const view = new DataView(counter);
  view.setUint32(4, step, false);

  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    keyData,
    { name: "HMAC", hash: "SHA-1" },
    false,
    ["sign"]
  );
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", cryptoKey, counter));
  const offset = sig[sig.length - 1] & 0x0f;
  const bin =
    ((sig[offset] & 0x7f) << 24) |
    ((sig[offset + 1] & 0xff) << 16) |
    ((sig[offset + 2] & 0xff) << 8) |
    (sig[offset + 3] & 0xff);
  return String(bin % 1_000_000).padStart(6, "0");
}

export default function AdminLoginPage() {
  const router = useRouter();
  const [step, setStep] = useState<"credentials" | "mfa">("credentials");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mfaCode, setMfaCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Authentication failed.");
        return;
      }
      if (data.user?.role !== "ADMIN") {
        setError("Access denied: Restricted to authorized VERICORE administrators.");
        return;
      }
      if (data.requiresMfa) {
        setStep("mfa");
      } else {
        router.push("/admin");
      }
    } catch {
      setError("Network error during administrator sign in.");
    } finally {
      setLoading(false);
    }
  }

  async function handleMfaSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/mfa/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: mfaCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid MFA code.");
        return;
      }
      router.push("/admin");
    } catch {
      setError("Network error during MFA verification.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGenerateDemoTotp() {
    const code = await computeDemoTotp("JBSWY3DPEHPK3PXP");
    setMfaCode(code);
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#012169]">
      <header className="bg-white border-b border-[#D9E1EC] px-6 py-3.5 flex items-center justify-between">
        <BrandLogo subtitle="Compliance Admin Portal" />
        <Link
          href="/"
          className="text-xs font-bold text-[#0052C2] underline hover:text-[#012169]"
        >
          ← Return to Public Site
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md overflow-hidden">
          <div className="h-1.5 w-full bg-[#E31837]" />
          <CardContent className="p-6 sm:p-7 space-y-5">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#E31837]">
                Restricted Compliance Portal
              </div>
              <h1 className="mt-1 text-2xl font-bold text-[#012169]">
                {step === "credentials"
                  ? "Administrator Sign In"
                  : "Multi-Factor Verification"}
              </h1>
              <p className="mt-1 text-sm text-[#4A5568]">
                {step === "credentials"
                  ? "Authorized compliance officers must complete password and TOTP MFA verification."
                  : "Enter the 6-digit RFC-6238 TOTP code from your authenticator app."}
              </p>
            </div>

            {error && (
              <div className="flex items-start gap-2.5 rounded-[4px] border border-[#D92D20]/30 bg-[#FDECEC] p-3 text-sm text-[#D92D20]">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {step === "credentials" ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="admin-email">Administrator Email</Label>
                  <Input
                    id="admin-email"
                    type="email"
                    required
                    placeholder="admin@vericore.financial"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="admin-password">Password</Label>
                  <Input
                    id="admin-password"
                    type="password"
                    required
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-full"
                  disabled={loading}
                >
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                  Continue to MFA Challenge
                </Button>

                {process.env.NEXT_PUBLIC_DEMO_MODE !== "false" && (
                  <div className="rounded-[4px] border border-[#D9E1EC] bg-[#F7F9FC] p-4 space-y-2">
                    <div className="text-xs font-bold uppercase tracking-wider text-[#012169]">
                      Demo Mode Admin Account
                    </div>
                    <div className="text-xs text-[#4A5568] font-mono space-y-0.5">
                      <div>Email: admin@vericore.financial</div>
                      <div>Pass: AdminVericore#2026</div>
                      <div>TOTP Secret: JBSWY3DPEHPK3PXP</div>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="w-full"
                      onClick={() => {
                        setEmail("admin@vericore.financial");
                        setPassword("AdminVericore#2026");
                      }}
                    >
                      Fill Demo Admin Credentials
                    </Button>
                  </div>
                )}
              </form>
            ) : (
              <form onSubmit={handleMfaSubmit} className="space-y-4">
                <div className="rounded-[4px] bg-[#F7F9FC] border border-[#D9E1EC] p-3 text-xs text-[#4A5568] flex items-center gap-2.5">
                  <KeyRound className="h-4 w-4 text-[#012169] shrink-0" />
                  <span>
                    Signed in as <strong className="text-[#1A202C]">{email}</strong>. Enter TOTP token.
                  </span>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="mfa-code">6-Digit Authenticator Code</Label>
                  <Input
                    id="mfa-code"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    placeholder="000000"
                    className="text-center font-mono text-lg tracking-[0.35em]"
                    value={mfaCode}
                    onChange={(e) => setMfaCode(e.target.value)}
                  />
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-full"
                  disabled={loading}
                >
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                  <ShieldCheck className="h-4 w-4" />
                  Verify &amp; Enter Admin Portal
                </Button>

                {process.env.NEXT_PUBLIC_DEMO_MODE !== "false" && (
                  <div className="rounded-[4px] border border-[#D9E1EC] bg-[#F7F9FC] p-3.5 space-y-2">
                    <div className="text-xs font-bold text-[#012169]">
                      Demo TOTP Helper (<span className="font-mono">JBSWY3DPEHPK3PXP</span>)
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="w-full"
                      onClick={handleGenerateDemoTotp}
                    >
                      Generate Current 6-Digit Demo TOTP
                    </Button>
                  </div>
                )}
              </form>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
