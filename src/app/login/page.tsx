"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertCircle, Loader2, Lock } from "lucide-react";
import { loginSchema } from "@/lib/validators";
import { PublicNavbar } from "@/components/public-navbar";
import { PublicFooter } from "@/components/public-footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  async function onSubmit(values: LoginFormValues) {
    setServerError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) {
        setServerError(data.error || "Invalid credentials");
        return;
      }
      router.push(data.user?.role === "ADMIN" ? "/admin" : "/dashboard");
    } catch {
      setServerError("Network error while signing in.");
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9FC]">
      <PublicNavbar />

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md space-y-4">
          <Card className="overflow-hidden">
            <div className="h-1.5 w-full bg-[#E31837]" />
            <CardContent className="p-6 sm:p-7 space-y-5">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#E31837]">
                  Digital Banking Portal
                </div>
                <h1 className="mt-1 text-2xl font-bold text-[#012169]">
                  Sign In to VERICORE
                </h1>
                <p className="mt-1 text-sm text-[#4A5568]">
                  Manage your digital accounts, debit cards, and card applications.
                </p>
              </div>

              {serverError && (
                <div className="flex items-start gap-2.5 rounded-[4px] border border-[#D92D20]/30 bg-[#FDECEC] p-3 text-sm text-[#D92D20]">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{serverError}</span>
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="email">User ID (Email)</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="elena.vance@vericore-demo.com"
                    {...register("email")}
                  />
                  {errors.email && (
                    <p className="text-xs text-[#D92D20]">{errors.email.message}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter password"
                    {...register("password")}
                  />
                  {errors.password && (
                    <p className="text-xs text-[#D92D20]">{errors.password.message}</p>
                  )}
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-full"
                  disabled={isSubmitting}
                >
                  {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  Log In
                </Button>
              </form>

              {process.env.NEXT_PUBLIC_DEMO_MODE !== "false" && (
                <div className="rounded-[4px] border border-[#D9E1EC] bg-[#F7F9FC] p-4 space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#012169]">
                    Demo Customer Account
                  </div>
                  <div className="text-xs text-[#4A5568] font-mono space-y-0.5">
                    <div>Email: elena.vance@vericore-demo.com</div>
                    <div>Pass: CustomerDemo#2026</div>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => {
                      setValue("email", "elena.vance@vericore-demo.com");
                      setValue("password", "CustomerDemo#2026");
                    }}
                  >
                    Fill Demo Customer Credentials
                  </Button>
                </div>
              )}

              <div className="pt-3 border-t border-[#D9E1EC] flex items-center justify-between text-xs">
                <Link
                  href="/register"
                  className="font-bold text-[#0052C2] underline hover:text-[#012169]"
                >
                  Open Digital Account
                </Link>
                <Link
                  href="/admin/login"
                  className="inline-flex items-center gap-1 font-bold text-[#0052C2] underline hover:text-[#012169]"
                >
                  <Lock className="h-3 w-3" />
                  Admin Login
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
