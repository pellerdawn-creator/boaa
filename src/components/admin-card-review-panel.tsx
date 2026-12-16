"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  FileText,
  Loader2,
  ShieldAlert,
  XCircle,
} from "lucide-react";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Label, Textarea } from "./ui/input";

type AdminAction = "APPROVE" | "REJECT" | "REQUEST_INFO" | "ESCALATE";

interface ModalCfg {
  action: AdminAction;
  title: string;
  description: string;
  variant: "primary" | "success" | "destructive" | "warning" | "navy";
}

export function AdminCardReviewPanel({
  applicationId,
  referenceNumber,
  currentIdentityStatus,
}: {
  applicationId: string;
  referenceNumber: string;
  currentIdentityStatus:
    | "PENDING"
    | "VERIFIED"
    | "ADDITIONAL_INFO_REQUIRED"
    | "FLAGGED"
    | "REJECTED";
}) {
  const router = useRouter();
  const [modal, setModal] = useState<ModalCfg | null>(null);
  const [reviewNote, setReviewNote] = useState("");
  const [cardBrand, setCardBrand] = useState<"visa" | "mastercard">("visa");
  const [identityStatus, setIdentityStatus] = useState(currentIdentityStatus);
  const [sendEmail, setSendEmail] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  function openModal(cfg: ModalCfg) {
    setError(null);
    setReviewNote("");
    setModal(cfg);
  }

  async function handleConfirm(e: React.FormEvent) {
    e.preventDefault();
    if (!modal) return;
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch(`/api/admin/card-applications/${applicationId}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: modal.action,
          reviewNote,
          cardBrand,
          identityVerificationStatus: identityStatus,
          sendEmail,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to record decision.");
        return;
      }

      setSuccessMsg(
        modal.action === "APPROVE"
          ? `Approved ${referenceNumber} and issued card •••• ${data.issuedCard?.lastFour} via authorized issuer (${data.issuedCard?.issuerCardReference}).`
          : `Decision (${modal.title}) recorded for ${referenceNumber}.`
      );
      setModal(null);
      router.refresh();
    } catch {
      setError("Network error recording review decision.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="overflow-hidden">
      <div className="h-1.5 w-full bg-[#E31837]" />
      <CardHeader className="border-b border-[#D9E1EC]">
        <CardTitle>Administrator Actions &amp; Card Issuance</CardTitle>
        <CardDescription>
          Approving an application submits a card issuance request to our authorized issuer, saves safe masked card metadata, logs an audit entry, and emails the customer.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-6 space-y-4">
        {successMsg && (
          <div className="flex items-center gap-2.5 rounded-[4px] border border-emerald-300 bg-emerald-50 p-3.5 text-sm text-emerald-900">
            <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Button
            variant="success"
            onClick={() =>
              openModal({
                action: "APPROVE",
                title: "Approve Application & Issue Card",
                description:
                  "This creates an issuer card request, saves masked card metadata (network, last 4, expiry, issuer ref), activates the customer's card, and sends Approval + Card Ready emails.",
                variant: "success",
              })
            }
          >
            <CheckCircle2 className="h-4 w-4" />
            Approve Application
          </Button>

          <Button
            variant="destructive"
            onClick={() =>
              openModal({
                action: "REJECT",
                title: "Reject Application",
                description:
                  "Reject this card application and record an internal compliance justification.",
                variant: "destructive",
              })
            }
          >
            <XCircle className="h-4 w-4" />
            Reject Application
          </Button>

          <Button
            variant="warning"
            onClick={() =>
              openModal({
                action: "REQUEST_INFO",
                title: "Request Additional Information",
                description:
                  "Ask the customer to confirm identity or address details before issuing a card.",
                variant: "warning",
              })
            }
          >
            <FileText className="h-4 w-4" />
            Request Additional Information
          </Button>

          <Button
            variant="outline"
            onClick={() =>
              openModal({
                action: "ESCALATE",
                title: "Escalate for Investigation",
                description:
                  "Flag this application for Senior Banking Security Investigation.",
                variant: "navy",
              })
            }
          >
            <ShieldAlert className="h-4 w-4" />
            Escalate for Investigation
          </Button>
        </div>
      </CardContent>

      <Dialog open={Boolean(modal)} onOpenChange={(o) => !o && setModal(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{modal?.title}</DialogTitle>
            <DialogDescription>{modal?.description}</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleConfirm} className="space-y-4">
            {error && (
              <div className="rounded-[4px] border border-[#D92D20]/30 bg-[#FDECEC] p-3 text-xs text-[#D92D20]">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {modal?.action === "APPROVE" && (
                <div className="space-y-1.5">
                  <Label>Issued Card Network</Label>
                  <select
                    value={cardBrand}
                    onChange={(e) => setCardBrand(e.target.value as "visa" | "mastercard")}
                    className="flex h-10 w-full rounded-[4px] border border-[#B8C4D6] bg-white px-3 text-sm"
                  >
                    <option value="visa">Visa Debit</option>
                    <option value="mastercard">Mastercard Debit</option>
                  </select>
                </div>
              )}

              <div className="space-y-1.5">
                <Label>Identity Verification Status</Label>
                <select
                  value={identityStatus}
                  onChange={(e) =>
                    setIdentityStatus(e.target.value as typeof currentIdentityStatus)
                  }
                  className="flex h-10 w-full rounded-[4px] border border-[#B8C4D6] bg-white px-3 text-sm"
                >
                  <option value="PENDING">PENDING</option>
                  <option value="VERIFIED">VERIFIED</option>
                  <option value="ADDITIONAL_INFO_REQUIRED">ADDITIONAL INFO REQUIRED</option>
                  <option value="FLAGGED">FLAGGED</option>
                  <option value="REJECTED">REJECTED</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="internal-review-note">
                Mandatory Internal Review Note <span className="text-[#E31837]">*</span>
              </Label>
              <Textarea
                id="internal-review-note"
                required
                minLength={10}
                placeholder="Document identity verification findings, delivery decision, or risk assessment (min 10 chars)..."
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
              />
            </div>

            <label className="flex items-center gap-2 text-xs text-[#4A5568] cursor-pointer">
              <input
                type="checkbox"
                checked={sendEmail}
                onChange={(e) => setSendEmail(e.target.checked)}
              />
              Send customer notification email via Resend
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setModal(null)}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant={modal?.variant ?? "primary"}
                disabled={submitting}
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Confirm Decision
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
