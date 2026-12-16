import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CreditCard,
  Lock,
  Mail,
  ShieldAlert,
  User,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { AdminCardReviewPanel } from "@/components/admin-card-review-panel";
import { formatDateTime, formatMaskedCard } from "@/lib/utils";

export default async function AdminCardApplicationReviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const app = await prisma.cardApplication.findUnique({
    where: { id },
    include: {
      customer: {
        include: {
          user: { select: { id: true, email: true, emailVerified: true, createdAt: true } },
        },
      },
      issuedCard: true,
      emailLogs: { orderBy: { sentAt: "desc" }, take: 10 },
    },
  });

  if (!app) notFound();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <Link
            href="/admin/applications"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0052C2] underline mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Card Applications
          </Link>
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-2xl font-bold text-[#012169] font-mono">
              {app.referenceNumber}
            </h2>
            <StatusBadge status={app.status} />
            <StatusBadge status={app.riskLevel} />
            {app.isDemo && (
              <span className="rounded bg-[#012169] px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                DEMO
              </span>
            )}
          </div>
          <p className="text-sm text-[#4A5568] mt-1">
            Applicant: {app.customer.fullName} • Submitted {formatDateTime(app.submittedAt)}
          </p>
        </div>

        <Link
          href={`/admin/emails?applicationId=${app.id}`}
          className="inline-flex items-center gap-2 rounded-[4px] border border-[#B8C4D6] bg-white px-4 py-2 text-sm font-bold text-[#0052C2] underline hover:bg-[#F7F9FC]"
        >
          <Mail className="h-4 w-4" />
          Email Customer
        </Link>
      </div>

      {/* CUSTOMER INFORMATION & CARD REQUEST (Section 7) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="shadow-none">
          <CardHeader className="border-b border-[#D9E1EC]">
            <CardTitle className="flex items-center gap-2">
              <User className="h-4 w-4 text-[#012169]" />
              Customer Information
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-2.5 text-sm">
            {[
              ["Full Name", app.customer.fullName],
              ["Email", app.customer.user.email],
              ["Phone Number", app.customer.phone],
              ["Country", app.customer.country],
              ["Address", app.customer.address],
              ["Date of Birth", app.customer.dateOfBirth],
              ["Application Reference", app.referenceNumber],
            ].map(([k, v]) => (
              <div
                key={k}
                className="flex justify-between gap-4 py-1.5 border-b border-[#D9E1EC] last:border-0"
              >
                <span className="text-[#4A5568] shrink-0">{k}</span>
                <span className="font-bold text-[#1A202C] text-right">{v}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="shadow-none">
          <CardHeader className="border-b border-[#D9E1EC]">
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-[#E31837]" />
              Card Request &amp; Verification
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-2.5 text-sm">
            <div className="flex justify-between py-1.5 border-b border-[#D9E1EC]">
              <span className="text-[#4A5568]">Requested Card Type</span>
              <span className="font-bold text-[#012169]">
                {app.cardType.replaceAll("_", " ")}
              </span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-[#D9E1EC]">
              <span className="text-[#4A5568]">Physical or Virtual</span>
              <span className="font-bold text-[#1A202C]">
                {app.cardType === "VIRTUAL_DEBIT" ? "Virtual" : "Physical"}
              </span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-[#D9E1EC]">
              <span className="text-[#4A5568]">New Card or Replacement</span>
              <span className="font-bold text-[#1A202C]">
                {app.requestType === "REPLACEMENT" ? "Replacement" : "New Card"}
              </span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-[#D9E1EC]">
              <span className="text-[#4A5568]">Delivery Preference</span>
              <span className="font-bold text-[#1A202C]">
                {app.deliveryPreference.replaceAll("_", " ")}
              </span>
            </div>
            {app.replacementReason && (
              <div className="flex justify-between py-1.5 border-b border-[#D9E1EC]">
                <span className="text-[#4A5568]">Replacement Reason</span>
                <span className="font-bold text-[#D92D20]">
                  {app.replacementReason.replaceAll("_", " ")}
                </span>
              </div>
            )}
            {app.existingCardLastFour && (
              <>
                <div className="flex justify-between py-1.5 border-b border-[#D9E1EC]">
                  <span className="text-[#4A5568]">Existing Card (Masked)</span>
                  <span className="font-mono font-bold text-[#012169]">
                    {formatMaskedCard(app.existingCardBrand, app.existingCardLastFour)}
                  </span>
                </div>
                {app.existingExpiryMonth && app.existingExpiryYear && (
                  <div className="flex justify-between py-1.5 border-b border-[#D9E1EC]">
                    <span className="text-[#4A5568]">Existing Card Expiry</span>
                    <span className="font-mono font-bold text-[#1A202C]">
                      {String(app.existingExpiryMonth).padStart(2, "0")}/
                      {app.existingExpiryYear}
                    </span>
                  </div>
                )}
                {app.issuingBank && (
                  <div className="flex justify-between py-1.5 border-b border-[#D9E1EC]">
                    <span className="text-[#4A5568]">Issuing Bank</span>
                    <span className="font-bold text-[#1A202C]">{app.issuingBank}</span>
                  </div>
                )}
              </>
            )}
            <div className="flex justify-between items-center py-1.5 border-b border-[#D9E1EC]">
              <span className="text-[#4A5568]">Email Verification</span>
              <StatusBadge status={app.customer.user.emailVerified ? "VERIFIED" : "PENDING"} />
            </div>
            <div className="flex justify-between items-center py-1.5 border-b border-[#D9E1EC]">
              <span className="text-[#4A5568]">Identity Verification Status</span>
              <StatusBadge status={app.customer.identityVerificationStatus} />
            </div>
            <div className="flex justify-between items-center py-1.5 border-b border-[#D9E1EC]">
              <span className="text-[#4A5568]">Application Completeness</span>
              <StatusBadge status="VERIFIED">{app.completenessStatus}</StatusBadge>
            </div>
            <div className="flex justify-between items-center py-1.5 border-b border-[#D9E1EC]">
              <span className="text-[#4A5568]">Supporting Documentation</span>
              <StatusBadge status={app.documentationStatus === "VERIFIED" ? "VERIFIED" : "PENDING"} />
            </div>
            <div className="flex justify-between items-center py-1.5">
              <span className="text-[#4A5568]">Fraud &amp; Risk Level</span>
              <StatusBadge status={app.riskLevel} />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Fraud & Risk Review Notes */}
      {app.riskNotes && (
        <div className="rounded-[4px] border border-[#D9E1EC] bg-white p-4 flex items-start gap-3 text-sm">
          <ShieldAlert className="h-5 w-5 text-[#E31837] shrink-0 mt-0.5" />
          <div>
            <div className="font-bold text-[#012169]">Fraud &amp; Risk Review Indicators</div>
            <p className="text-xs text-[#4A5568] mt-0.5">{app.riskNotes}</p>
          </div>
        </div>
      )}

      {/* Issued Card Safe Metadata (Section 8 — NEVER exposes CVV, PIN, or full PAN) */}
      {app.issuedCard && (
        <Card className="border-emerald-300 shadow-none">
          <CardHeader className="border-b border-[#D9E1EC] bg-emerald-50">
            <CardTitle className="text-emerald-900 flex items-center justify-between">
              <span>Issued Card Metadata (Authorized Issuer)</span>
              {app.issuedCard.isDemo && (
                <span className="rounded bg-[#012169] px-2 py-0.5 text-[10px] font-bold text-white">
                  DEMO
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 text-xs">
            <div>
              <div className="text-[#4A5568]">Card Network</div>
              <div className="font-bold uppercase text-[#012169] mt-1">
                {app.issuedCard.cardBrand}
              </div>
            </div>
            <div>
              <div className="text-[#4A5568]">Masked Card Number</div>
              <div className="font-mono font-bold text-[#012169] mt-1">
                •••• •••• •••• {app.issuedCard.lastFour}
              </div>
            </div>
            <div>
              <div className="text-[#4A5568]">Last Four Digits</div>
              <div className="font-mono font-bold text-[#012169] mt-1">
                {app.issuedCard.lastFour}
              </div>
            </div>
            <div>
              <div className="text-[#4A5568]">Expiry Month / Year</div>
              <div className="font-mono font-bold text-[#012169] mt-1">
                {String(app.issuedCard.expiryMonth).padStart(2, "0")}/
                {app.issuedCard.expiryYear}
              </div>
            </div>
            <div>
              <div className="text-[#4A5568]">Card Issuance Reference</div>
              <div className="font-mono text-[#1A202C] mt-1 break-all">
                {app.issuedCard.issuerCardReference}
              </div>
            </div>
            <div>
              <div className="text-[#4A5568]">Card Status &amp; Date</div>
              <div className="mt-1">
                <StatusBadge status={app.issuedCard.cardStatus} />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="rounded-[4px] border border-[#D9E1EC] bg-[#EEF2F7] p-3.5 text-xs text-[#4A5568] flex items-center gap-2">
        <Lock className="h-4 w-4 text-[#012169] shrink-0" />
        <span>
          <strong>Administrator Confidentiality Rule:</strong> Full PANs, CVVs, and PINs are never exposed to administrators or stored in VERICORE databases.
        </span>
      </div>

      {/* ADMINISTRATOR ACTIONS PANEL */}
      <AdminCardReviewPanel
        applicationId={app.id}
        referenceNumber={app.referenceNumber}
        currentIdentityStatus={app.customer.identityVerificationStatus}
      />

      {/* Internal Review Note History */}
      {app.reviewNote && (
        <Card className="shadow-none">
          <CardHeader className="border-b border-[#D9E1EC]">
            <CardTitle>Recorded Review Note</CardTitle>
          </CardHeader>
          <CardContent className="p-5 text-sm text-[#1A202C]">
            <p>{app.reviewNote}</p>
            {app.reviewedAt && (
              <p className="text-xs text-[#4A5568] mt-2">
                Reviewed on {formatDateTime(app.reviewedAt)}
              </p>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
