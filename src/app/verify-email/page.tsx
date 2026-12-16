"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, AlertCircle, Loader2, MailCheck } from "lucide-react";
import { PublicNavbar } from "@/components/public-navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

function VerifyEmailInner() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const [status, setStatus] = useState<"loading" | "success" | "error">(
    token ? "loading" : "error"
  );
  const [message, setMessage] = useState(
    token ? "Verifying your business email token..." : "No verification token provided."
  );

  useEffect(() => {
    if (!token) return;
    fetch("/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    })
      .then(async (res) => {
        const data = await res.json();
        if (res.ok) {
          setStatus("success");
          setMessage(data.message || "Email verified successfully.");
        } else {
          setStatus("error");
          setMessage(data.error || "Verification token invalid or expired.");
        }
      })
      .catch(() => {
        setStatus("error");
        setMessage("Unable to verify email token.");
      });
  }, [token]);

  return (
    <Card className="w-full max-w-md text-center overflow-hidden">
      <div className="h-1.5 w-full bg-[#E31837]" />
      <CardHeader>
        <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-[#EEF2F7] text-[#012169]">
          <MailCheck className="h-6 w-6" />
        </div>
        <CardTitle className="text-xl">Business Email Verification</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        {status === "loading" && (
          <div className="flex flex-col items-center gap-3 py-4">
            <Loader2 className="h-8 w-8 animate-spin text-[#0052C2]" />
            <p className="text-sm text-[#4A5568]">{message}</p>
          </div>
        )}
        {status === "success" && (
          <div className="space-y-4">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-700" />
            <p className="text-sm font-bold text-[#012169]">{message}</p>
            <Button variant="primary" asChild className="w-full">
              <Link href="/dashboard">Proceed to Business Dashboard</Link>
            </Button>
          </div>
        )}
        {status === "error" && (
          <div className="space-y-4">
            <AlertCircle className="mx-auto h-10 w-10 text-[#D92D20]" />
            <p className="text-sm text-[#D92D20]">{message}</p>
            <Button variant="outline" asChild className="w-full">
              <Link href="/login">Return to Sign In</Link>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function VerifyEmailPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9FC]">
      <PublicNavbar />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <Suspense fallback={<Loader2 className="h-8 w-8 animate-spin text-[#0052C2]" />}>
          <VerifyEmailInner />
        </Suspense>
      </main>
    </div>
  );
}
