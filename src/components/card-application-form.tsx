"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, CreditCard, Loader2, ShieldCheck } from "lucide-react";
import { Card, CardContent } from "./ui/card";
import { Input, Label } from "./ui/input";
import { Button } from "./ui/button";
import { StatusBadge } from "./ui/badge";
import { SecurityWarningBanner } from "./security-warning-banner";
import { formatDateTime } from "@/lib/utils";

interface CreatedApplication {
  id: string;
  referenceNumber: string;
  submittedAt: string;
  status: string;
  cardType: string;
  deliveryPreference: string;
}

export function CardApplicationForm({
  defaultValues,
  compact = false,
}: {
  defaultValues?: {
    fullName?: string;
    email?: string;
    phone?: string;
    country?: string;
    dateOfBirth?: string;
    address?: string;
  };
  compact?: boolean;
}) {
  const [fullName, setFullName] = useState(defaultValues?.fullName ?? "");
  const [email, setEmail] = useState(defaultValues?.email ?? "");
  const [phone, setPhone] = useState(defaultValues?.phone ?? "");
  const [country, setCountry] = useState(defaultValues?.country ?? "United States");
  const [dateOfBirth, setDateOfBirth] = useState(defaultValues?.dateOfBirth ?? "");
  const [address, setAddress] = useState(defaultValues?.address ?? "");
  const [cardType, setCardType] = useState<
    "VIRTUAL_DEBIT" | "PHYSICAL_DEBIT" | "REPLACEMENT_CARD"
  >("VIRTUAL_DEBIT");
  const [deliveryPreference, setDeliveryPreference] = useState<
    "INSTANT_DIGITAL" | "STANDARD_MAIL" | "EXPRESS_COURIER"
  >("INSTANT_DIGITAL");

  // Safe identification metadata for replacement requests ONLY (never CVV or PIN)
  const [existingCardBrand, setExistingCardBrand] = useState("visa");
  const [existingCardDigits, setExistingCardDigits] = useState("");
  const [existingExpiryMonth, setExistingExpiryMonth] = useState("12");
  const [existingExpiryYear, setExistingExpiryYear] = useState("2028");
  const [issuingBank, setIssuingBank] = useState("VERICORE FINANCIAL");
  const [includeExistingCard, setIncludeExistingCard] = useState(false);
  const [replacementReason, setReplacementReason] = useState<
    | "LOST_CARD"
    | "STOLEN_CARD"
    | "DAMAGED_CARD"
    | "EXPIRED_CARD"
    | "SUSPECTED_UNAUTHORIZED_ACTIVITY"
  >("LOST_CARD");

  const [termsAccepted, setTermsAccepted] = useState(false);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedApp, setSubmittedApp] = useState<CreatedApplication | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const showExistingCardFields =
      cardType === "REPLACEMENT_CARD" || includeExistingCard;

    if (showExistingCardFields && existingCardDigits) {
      if (!/^\d{4,19}$/.test(existingCardDigits)) {
        setError("Enter 4–19 card digits (masked to last 4 digits before saving).");
        return;
      }
    }

    if (!termsAccepted || !privacyAccepted) {
      setError("Please accept both the Terms & Conditions and Privacy Policy.");
      return;
    }

    setSubmitting(true);
    try {
      // Mask existing card digits client-side so only safe last 4 digits are transmitted/stored (never full PAN or CVV)
      const safeLastFour =
        showExistingCardFields && existingCardDigits.length >= 4
          ? existingCardDigits.slice(-4)
          : undefined;

      const res = await fetch("/api/card-applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          country,
          dateOfBirth,
          address,
          cardType,
          deliveryPreference,
          replacementReason:
            cardType === "REPLACEMENT_CARD" ? replacementReason : undefined,
          existingCardBrand:
            showExistingCardFields && safeLastFour ? existingCardBrand : undefined,
          existingCardLastFour: safeLastFour,
          existingExpiryMonth:
            showExistingCardFields && safeLastFour ? Number(existingExpiryMonth) : undefined,
          existingExpiryYear:
            showExistingCardFields && safeLastFour ? Number(existingExpiryYear) : undefined,
          issuingBank:
            showExistingCardFields && safeLastFour ? issuingBank : undefined,
          termsAccepted: true,
          privacyAccepted: true,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit card application.");
        return;
      }
      setSubmittedApp(data.application);
    } catch {
      setError("Network error submitting your card application.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submittedApp) {
    return (
      <Card className="overflow-hidden">
        <div className="h-1.5 w-full bg-[#E31837]" />
        <CardContent className="p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-3">
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-700" />
            <h3 className="text-2xl font-bold text-[#012169]">
              Application Submitted Successfully!
            </h3>
            <p className="text-sm text-[#4A5568] max-w-xl mx-auto">
              Thank you for choosing VERICORE FINANCIAL. Your card application has been received and is now awaiting review by our banking operations team.
            </p>
          </div>

          <div className="rounded-[4px] border border-[#D9E1EC] bg-[#F7F9FC] p-5 text-sm space-y-2.5 max-w-xl mx-auto">
            <div className="flex justify-between gap-4">
              <span className="text-[#4A5568]">Application Reference Number</span>
              <span className="font-mono font-bold text-[#012169]">
                {submittedApp.referenceNumber}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[#4A5568]">Submission Date</span>
              <span className="font-medium text-[#1A202C]">
                {formatDateTime(submittedApp.submittedAt)}
              </span>
            </div>
            <div className="flex justify-between items-center gap-4">
              <span className="text-[#4A5568]">Application Status</span>
              <StatusBadge status={submittedApp.status} />
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[#4A5568]">Expected Next Step</span>
              <span className="font-bold text-[#012169] text-right">
                Banking Operations Review &amp; Card Issuance
              </span>
            </div>
          </div>

          <SecurityWarningBanner compact />

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button variant="primary" asChild>
              <Link href="/dashboard">Go to Customer Dashboard</Link>
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setSubmittedApp(null);
                setTermsAccepted(false);
                setPrivacyAccepted(false);
              }}
            >
              Submit Another Application
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      <div className="h-1.5 w-full bg-[#E31837]" />
      <CardContent className={compact ? "p-5 space-y-4" : "p-6 sm:p-8 space-y-5"}>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D9E1EC] pb-3">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[#E31837]">
              Digital &amp; Physical Card Issuance
            </div>
            <h3 className="text-xl font-bold text-[#012169] flex items-center gap-2 mt-0.5">
              <CreditCard className="h-5 w-5 text-[#012169]" />
              Apply for a VERICORE Card
            </h3>
          </div>
          <span className="rounded-full border border-[#D9E1EC] bg-[#F7F9FC] px-3 py-1 text-[11px] font-bold text-[#0052C2]">
            Instant Review Queue
          </span>
        </div>

        {error && (
          <div className="flex items-start gap-2.5 rounded-[4px] border border-[#D92D20]/30 bg-[#FDECEC] p-3.5 text-sm text-[#D92D20]">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="ca-name">Full Legal Name</Label>
              <Input
                id="ca-name"
                required
                placeholder="Elena Vance"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ca-email">Email Address</Label>
              <Input
                id="ca-email"
                type="email"
                required
                placeholder="elena.vance@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ca-phone">card Number</Label>
              <Input
                id="ca-phone"
                required
                placeholder=" 555-0142"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ca-country">Country of Residence</Label>
              <Input
                id="ca-country"
                required
                placeholder="United States"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ca-dob">Expiry date</Label>
              <Input
                id="ca-dob"
                type="date"
                required
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ca-address">
                CVV{" "}
                <span className="font-normal text-[#66738A]">(Optional)</span>
              </Label>
              <Input
                id="ca-address"
                placeholder="123"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>

            <div className="space-y-1.5 sm:col-span-1 lg:col-span-2">
              <Label htmlFor="ca-cardtype">Card Type Requested</Label>
              <select
                id="ca-cardtype"
                value={cardType}
                onChange={(e) => {
                  const val = e.target.value as
                    | "VIRTUAL_DEBIT"
                    | "PHYSICAL_DEBIT"
                    | "REPLACEMENT_CARD";
                  setCardType(val);
                  if (val === "VIRTUAL_DEBIT") setDeliveryPreference("INSTANT_DIGITAL");
                  else if (deliveryPreference === "INSTANT_DIGITAL")
                    setDeliveryPreference("STANDARD_MAIL");
                }}
                className="flex h-10 w-full rounded-[4px] border border-[#B8C4D6] bg-white px-3.5 py-2 text-sm text-[#1A202C] focus:outline-none focus:border-[#E31837] focus:ring-1 focus:ring-[#E31837]"
              >
                <option value="VIRTUAL_DEBIT">Virtual Debit Card</option>
                <option value="PHYSICAL_DEBIT">Physical Debit Card</option>
                <option value="REPLACEMENT_CARD">Replacement Card</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ca-delivery">Card Delivery Preference</Label>
              <select
                id="ca-delivery"
                value={deliveryPreference}
                onChange={(e) =>
                  setDeliveryPreference(
                    e.target.value as
                      | "INSTANT_DIGITAL"
                      | "STANDARD_MAIL"
                      | "EXPRESS_COURIER"
                  )
                }
                className="flex h-10 w-full rounded-[4px] border border-[#B8C4D6] bg-white px-3.5 py-2 text-sm text-[#1A202C] focus:outline-none focus:border-[#E31837] focus:ring-1 focus:ring-[#E31837]"
              >
                <option value="INSTANT_DIGITAL">Instant Digital Issuance</option>
                <option value="STANDARD_MAIL">Standard Mail (5–7 Business Days)</option>
                <option value="EXPRESS_COURIER">Express Courier (2–3 Business Days)</option>
              </select>
            </div>
          </div>

          {cardType !== "REPLACEMENT_CARD" && (
            <label className="inline-flex items-center gap-2 text-xs font-bold text-[#012169] cursor-pointer">
              <input
                type="checkbox"
                checked={includeExistingCard}
                onChange={(e) => setIncludeExistingCard(e.target.checked)}
                className="h-4 w-4 accent-[#E31837]"
              />
              <span>Reference an existing card for this application (safe masked metadata only)</span>
            </label>
          )}

          {/* Safe Existing-Card Identification (NEVER CVV or PIN) */}
          {(cardType === "REPLACEMENT_CARD" || includeExistingCard) && (
            <div className="rounded-[4px] border border-[#B8C4D6] bg-[#F7F9FC] p-4 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="text-sm font-bold text-[#012169]">
                    Existing Card Identification (Safe Metadata Only)
                  </h4>
                  <p className="text-xs text-[#4A5568]">
                    For your security, VERICORE never asks for your Card CVV, Card PIN, or Social Security Number.
                  </p>
                </div>
                <ShieldCheck className="h-5 w-5 text-[#0052C2] shrink-0" />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="space-y-1.5">
                  <Label htmlFor="rep-brand">Card Brand</Label>
                  <select
                    id="rep-brand"
                    value={existingCardBrand}
                    onChange={(e) => setExistingCardBrand(e.target.value)}
                    className="flex h-10 w-full rounded-[4px] border border-[#B8C4D6] bg-white px-3 text-sm"
                  >
                    <option value="visa">Visa</option>
                    <option value="mastercard">Mastercard</option>
                    <option value="amex">American Express</option>
                    <option value="discover">Discover</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="rep-digits">Card Digits (19 digits or less)</Label>
                  <Input
                    id="rep-digits"
                    inputMode="numeric"
                    maxLength={19}
                    placeholder="Masked to last 4 in browser"
                    value={existingCardDigits}
                    onChange={(e) =>
                      setExistingCardDigits(e.target.value.replace(/\D/g, "").slice(0, 19))
                    }
                    className="font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="rep-bank">Issuing Bank</Label>
                  <Input
                    id="rep-bank"
                    value={issuingBank}
                    onChange={(e) => setIssuingBank(e.target.value)}
                  />
                </div>

                {cardType === "REPLACEMENT_CARD" && (
                  <div className="space-y-1.5">
                    <Label htmlFor="rep-reason">Reason for Replacement</Label>
                    <select
                      id="rep-reason"
                      value={replacementReason}
                      onChange={(e) =>
                        setReplacementReason(
                          e.target.value as
                            | "LOST_CARD"
                            | "STOLEN_CARD"
                            | "DAMAGED_CARD"
                            | "EXPIRED_CARD"
                            | "SUSPECTED_UNAUTHORIZED_ACTIVITY"
                        )
                      }
                      className="flex h-10 w-full rounded-[4px] border border-[#B8C4D6] bg-white px-3 text-sm"
                    >
                      <option value="LOST_CARD">Lost card</option>
                      <option value="STOLEN_CARD">Stolen card</option>
                      <option value="DAMAGED_CARD">Damaged card</option>
                      <option value="EXPIRED_CARD">Expired card</option>
                      <option value="SUSPECTED_UNAUTHORIZED_ACTIVITY">
                        Suspected unauthorized activity
                      </option>
                    </select>
                  </div>
                )}

                <div className="space-y-1.5">
                  <Label htmlFor="rep-exp-m">Expiry Month</Label>
                  <select
                    id="rep-exp-m"
                    value={existingExpiryMonth}
                    onChange={(e) => setExistingExpiryMonth(e.target.value)}
                    className="flex h-10 w-full rounded-[4px] border border-[#B8C4D6] bg-white px-3 text-sm"
                  >
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                      <option key={m} value={m}>
                        {String(m).padStart(2, "0")}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="rep-exp-y">Expiry Year</Label>
                  <select
                    id="rep-exp-y"
                    value={existingExpiryYear}
                    onChange={(e) => setExistingExpiryYear(e.target.value)}
                    className="flex h-10 w-full rounded-[4px] border border-[#B8C4D6] bg-white px-3 text-sm"
                  >
                    {Array.from({ length: 12 }, (_, i) => 2024 + i).map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Terms & Privacy Checkboxes */}
          <div className="rounded-[4px] border border-[#D9E1EC] bg-[#F7F9FC] p-4 space-y-2.5 text-xs text-[#1A202C]">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                required
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#E31837] shrink-0"
              />
              <span>
                I accept the{" "}
                <Link href="/security" className="font-bold text-[#0052C2] underline">
                  Terms &amp; Conditions
                </Link>{" "}
                and acknowledge that VERICORE FINANCIAL never asks for my card PIN or CVV.
              </span>
            </label>

            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                required
                checked={privacyAccepted}
                onChange={(e) => setPrivacyAccepted(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#E31837] shrink-0"
              />
              <span>
                I accept the{" "}
                <Link href="/security" className="font-bold text-[#0052C2] underline">
                  Privacy Policy
                </Link>{" "}
                and consent to banking operations review for card issuance.
              </span>
            </label>
          </div>

          <Button type="submit" variant="primary" size="lg" disabled={submitting}>
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Submit Application
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
