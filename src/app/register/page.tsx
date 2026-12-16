"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, AlertCircle, Loader2, Lock, ShieldCheck } from "lucide-react";
import { registerSchema } from "@/lib/validators";
import { PublicNavbar } from "@/components/public-navbar";
import { PublicFooter } from "@/components/public-footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [demoVerifyUrl, setDemoVerifyUrl] = useState<string | null>(null);
  const [registered, setRegistered] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { country: "United States" },
  });

  async function onSubmit(values: RegisterFormValues) {
    setServerError(null);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) {
        setServerError(data.error || "Unable to open account.");
        return;
      }
      setRegistered(true);
      if (data.demoVerificationUrl) {
        setDemoVerifyUrl(data.demoVerificationUrl);
      } else {
        router.push("/dashboard");
      }
    } catch {
      setServerError("Network error while opening your digital banking account.");
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9FC]">
      <PublicNavbar />

      <div className="bg-[#012169] text-white border-b border-[#D9E1EC]">
        <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
          <div className="text-xs font-bold uppercase tracking-wider text-[#D9E1EC]">
            Digital Banking Enrollment
          </div>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-white">
            Open Your VERICORE Digital Account
          </h1>
          <p className="mt-1 text-sm text-[#EEF2F7]">
            Create your secure customer profile to apply for Virtual and Physical Debit Cards, manage balances, and track card delivery.
          </p>
        </div>
      </div>

      <main className="flex-1 mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          <Card className="lg:col-span-8 overflow-hidden">
            <div className="h-1.5 w-full bg-[#E31837]" />
            <CardContent className="p-6 sm:p-8">
              {registered ? (
                <div className="py-6 space-y-5 text-center">
                  <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-700" />
                  <div className="space-y-1.5">
                    <h2 className="text-xl font-bold text-[#012169]">
                      Digital Banking Account Created
                    </h2>
                    <p className="text-sm text-[#4A5568] max-w-md mx-auto">
                      Your customer profile is saved in PostgreSQL and your confirmation email has been dispatched.
                    </p>
                  </div>

                  {demoVerifyUrl && (
                    <div className="rounded-[4px] border border-[#B8C4D6] bg-[#F7F9FC] p-4 text-left space-y-2">
                      <div className="text-xs font-bold uppercase tracking-wider text-[#012169]">
                        Demo Mode: Confirm Email Ownership
                      </div>
                      <Link
                        href={demoVerifyUrl.replace(/^https?:\/\/[^/]+/, "")}
                        className="inline-block text-sm font-bold text-[#0052C2] underline hover:text-[#012169] break-all"
                      >
                        Confirm Email Address →
                      </Link>
                    </div>
                  )}

                  <div className="pt-2">
                    <Button variant="primary" onClick={() => router.push("/dashboard")}>
                      Continue to Customer Dashboard
                    </Button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                  {serverError && (
                    <div className="flex items-start gap-2.5 rounded-[4px] border border-[#D92D20]/30 bg-[#FDECEC] p-3.5 text-sm text-[#D92D20]">
                      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                      <span>{serverError}</span>
                    </div>
                  )}

                  <div>
                    <h2 className="text-base font-bold text-[#012169] border-b border-[#D9E1EC] pb-2 mb-4">
                      1. Personal Information
                    </h2>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <Label htmlFor="fullName">Full Legal Name</Label>
                        <Input id="fullName" placeholder="Elena Vance" {...register("fullName")} />
                        {errors.fullName && (
                          <p className="text-xs text-[#D92D20]">{errors.fullName.message}</p>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="dateOfBirth">Date of Birth</Label>
                        <Input id="dateOfBirth" type="date" {...register("dateOfBirth")} />
                        {errors.dateOfBirth && (
                          <p className="text-xs text-[#D92D20]">{errors.dateOfBirth.message}</p>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="email">Email Address</Label>
                        <Input
                          id="email"
                          type="email"
                          placeholder="elena.vance@example.com"
                          {...register("email")}
                        />
                        {errors.email && (
                          <p className="text-xs text-[#D92D20]">{errors.email.message}</p>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="phone">Phone Number</Label>
                        <Input id="phone" placeholder="+1 (212) 555-0142" {...register("phone")} />
                        {errors.phone && (
                          <p className="text-xs text-[#D92D20]">{errors.phone.message}</p>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="country">Country of Residence</Label>
                        <Input id="country" {...register("country")} />
                        {errors.country && (
                          <p className="text-xs text-[#D92D20]">{errors.country.message}</p>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="address">
                          Residential Address{" "}
                          <span className="font-normal text-[#66738A]">(Optional)</span>
                        </Label>
                        <Input
                          id="address"
                          placeholder="450 Lexington Ave, New York, NY"
                          {...register("address")}
                        />
                        {errors.address && (
                          <p className="text-xs text-[#D92D20]">{errors.address.message}</p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div>
                    <h2 className="text-base font-bold text-[#012169] border-b border-[#D9E1EC] pb-2 mb-4">
                      2. Online Banking Password
                    </h2>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <Label htmlFor="password">Password</Label>
                        <Input
                          id="password"
                          type="password"
                          placeholder="Min 10 chars, upper, lower, digit, symbol"
                          {...register("password")}
                        />
                        {errors.password && (
                          <p className="text-xs text-[#D92D20]">{errors.password.message}</p>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="confirmPassword">Confirm Password</Label>
                        <Input
                          id="confirmPassword"
                          type="password"
                          placeholder="Re-enter password"
                          {...register("confirmPassword")}
                        />
                        {errors.confirmPassword && (
                          <p className="text-xs text-[#D92D20]">{errors.confirmPassword.message}</p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[#D9E1EC]">
                    <Button type="submit" variant="primary" size="lg" disabled={isSubmitting}>
                      {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                      Open Digital Account
                    </Button>
                    <div className="text-sm text-[#4A5568]">
                      Already have an account?{" "}
                      <Link href="/login" className="font-bold text-[#0052C2] underline">
                        Sign In
                      </Link>
                    </div>
                  </div>
                </form>
              )}
            </CardContent>
          </Card>

          <div className="lg:col-span-4 space-y-4">
            <Card className="shadow-none">
              <CardContent className="p-5 pt-5 space-y-3 text-xs text-[#4A5568]">
                <div className="flex items-center gap-2 text-sm font-bold text-[#012169]">
                  <ShieldCheck className="h-4 w-4 text-[#E31837]" />
                  Digital Account Benefits
                </div>
                <ul className="space-y-1.5 list-disc pl-4 leading-relaxed">
                  <li>Apply for Virtual or Physical Debit Cards online.</li>
                  <li>Freeze, unfreeze, or replace lost cards in seconds.</li>
                  <li>Real-time transaction and delivery notifications.</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="shadow-none bg-[#EEF2F7]">
              <CardContent className="p-5 pt-5 space-y-2 text-xs text-[#4A5568]">
                <div className="flex items-center gap-2 text-sm font-bold text-[#012169]">
                  <Lock className="h-4 w-4 text-[#012169]" />
                  Security Promise
                </div>
                <p className="leading-relaxed">
                  VERICORE never collects your Card PIN, CVV, or Social Security Number during registration.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
