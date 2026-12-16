"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, CircleDollarSign, Loader2 } from "lucide-react";
import { Input, Label } from "./ui/input";
import { Button } from "./ui/button";

export function HeroSignInCard() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [saveUserId, setSaveUserId] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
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
        setError(data.error || "Invalid email or password.");
        return;
      }
      router.push(data.user?.role === "ADMIN" ? "/admin" : "/dashboard");
    } catch {
      setError("Unable to reach authentication service.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3 w-full">
      <div className="rounded-[6px] bg-white border border-[#D9E1EC] shadow-[0_2px_12px_rgba(1,16,52,0.22)] overflow-hidden">
        {/* Partial top-left red brand bar matching institutional card chrome */}
        <div className="bg-white">
          <div className="h-[5px] w-28 bg-[#E31837]" />
        </div>

        <form onSubmit={handleSubmit} className="px-5 pt-4 pb-5 space-y-3.5 text-[#1A202C]">
          {error && (
            <div className="flex items-start gap-2 rounded-[4px] border border-[#D92D20]/30 bg-[#FDECEC] p-2.5 text-xs text-[#D92D20]">
              <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <Label htmlFor="hero-email" className="text-xs font-bold text-[#1A202C]">
                User ID
              </Label>
              {process.env.NEXT_PUBLIC_DEMO_MODE !== "false" && (
                <button
                  type="button"
                  onClick={() => {
                    setEmail("elena.vance@vericore-demo.com");
                    setPassword("CustomerDemo#2026");
                  }}
                  className="text-[11px] font-bold text-[#0052C2] underline hover:text-[#012169] cursor-pointer"
                >
                  Fill Demo
                </button>
              )}
            </div>
            <Input
              id="hero-email"
              type="email"
              required
              placeholder="you@domain.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-9 bg-white border-[#B8C4D6]"
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="hero-password" className="text-xs font-bold text-[#1A202C]">
              Password
            </Label>
            <Input
              id="hero-password"
              type="password"
              required
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-9 bg-white border-[#B8C4D6]"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-[#1A202C] cursor-pointer">
            <input
              type="checkbox"
              checked={saveUserId}
              onChange={(e) => setSaveUserId(e.target.checked)}
              className="h-4 w-4 rounded-[2px] border-[#B8C4D6]"
            />
            <span>Save user ID</span>
          </label>

          <Button
            type="submit"
            variant="pillNavy"
            className="w-full h-10 text-sm font-bold shadow-xs"
            disabled={loading}
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Log in
          </Button>

          <div className="pt-0.5 text-center space-y-1.5 text-xs">
            <div>
              <Link
                href="/login"
                className="text-[#0052C2] underline underline-offset-2 hover:text-[#012169]"
              >
                Forgot user ID/password
              </Link>
            </div>
            <div className="flex items-center justify-center gap-3.5">
              <Link
                href="/security"
                className="text-[#0052C2] underline underline-offset-2 hover:text-[#012169]"
              >
                Security &amp; Help
              </Link>
              <Link
                href="/register"
                className="text-[#0052C2] underline underline-offset-2 hover:text-[#012169]"
              >
                Enroll
              </Link>
            </div>
          </div>
        </form>
      </div>

      <Link
        href="/register"
        className="flex items-center gap-2.5 rounded-[6px] bg-white border border-[#D9E1EC] px-4 py-3 text-sm font-normal text-[#1A202C] shadow-[0_2px_8px_rgba(1,16,52,0.14)] hover:bg-[#F7F9FC] transition-colors"
      >
        <CircleDollarSign className="h-4.5 w-4.5 text-[#4A5568] shrink-0" />
        <span>Open an account</span>
      </Link>
    </div>
  );
}
