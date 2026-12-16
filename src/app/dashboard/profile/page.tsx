"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, AlertTriangle, Loader2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function CustomerProfileSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("");
  const [address, setAddress] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [demoVerifyUrl, setDemoVerifyUrl] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((data) => {
        if (data?.user) {
          setEmail(data.user.email);
          setEmailVerified(data.user.emailVerified);
          if (data.user.customer) {
            setFullName(data.user.customer.fullName);
            setPhone(data.user.customer.phone);
            setCountry(data.user.customer.country);
            setAddress(data.user.customer.address);
            setDateOfBirth(data.user.customer.dateOfBirth);
          }
        }
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);
    const res = await fetch("/api/customer/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName, phone, country, address, dateOfBirth }),
    });
    const data = await res.json();
    setSaving(false);
    setStatusMsg(res.ok ? "Profile settings updated." : data.error || "Update failed");
  }

  async function handleResendVerify() {
    const res = await fetch("/api/customer/profile", { method: "POST" });
    const data = await res.json();
    if (data.demoVerificationUrl) setDemoVerifyUrl(data.demoVerificationUrl);
    setStatusMsg(data.message || "Verification email dispatched.");
  }

  if (loading) {
    return (
      <div className="p-10 flex justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-[#0052C2]" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#012169]">Profile Settings</h2>
        <p className="text-sm text-[#4A5568]">
          Keep your residential address and contact information accurate for physical card delivery.
        </p>
      </div>

      <Card className="shadow-none">
        <CardContent className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {emailVerified ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0" />
            ) : (
              <AlertTriangle className="h-5 w-5 text-amber-700 shrink-0" />
            )}
            <div className="text-sm">
              <div className="font-bold text-[#012169]">{email}</div>
              <div className="text-xs text-[#4A5568]">
                {emailVerified
                  ? "Email ownership verified"
                  : "Email verification pending"}
              </div>
            </div>
          </div>
          {!emailVerified && (
            <Button size="sm" variant="outline" onClick={handleResendVerify}>
              Send Verification Email
            </Button>
          )}
        </CardContent>
      </Card>

      {demoVerifyUrl && (
        <div className="rounded-[4px] border border-[#B8C4D6] bg-white p-4 text-sm">
          <strong className="text-[#012169]">Demo Verification Link:</strong>{" "}
          <Link
            href={demoVerifyUrl.replace(/^https?:\/\/[^/]+/, "")}
            className="text-[#0052C2] font-bold underline break-all"
          >
            Click here to verify email ownership
          </Link>
        </div>
      )}

      <Card className="shadow-none">
        <CardHeader className="border-b border-[#D9E1EC]">
          <CardTitle>Personal Details</CardTitle>
          <CardDescription>Used for identity verification and card delivery.</CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          {statusMsg && (
            <div className="mb-4 rounded-[4px] border border-[#B8C4D6] bg-[#F7F9FC] p-3 text-sm text-[#012169]">
              {statusMsg}
            </div>
          )}
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Full Legal Name</Label>
                <Input value={fullName} onChange={(e) => setFullName(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label>Phone Number</Label>
                <Input value={phone} onChange={(e) => setPhone(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label>Country of Residence</Label>
                <Input value={country} onChange={(e) => setCountry(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label>Date of Birth</Label>
                <Input
                  type="date"
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label>
                  Residential Address{" "}
                  <span className="font-normal text-[#66738A]">(Optional)</span>
                </Label>
                <Input value={address} onChange={(e) => setAddress(e.target.value)} />
              </div>
            </div>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              Save Profile Settings
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
