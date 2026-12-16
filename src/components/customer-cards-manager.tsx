"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Eye,
  Loader2,
  Lock,
  RefreshCw,
  ShieldAlert,
  Snowflake,
  Truck,
  Unlock,
  Wifi,
} from "lucide-react";
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { StatusBadge } from "./ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { formatDate, formatMaskedCard } from "@/lib/utils";

export interface CustomerCardItem {
  id: string;
  issuerCardReference: string;
  cardBrand: string;
  lastFour: string;
  expiryMonth: number;
  expiryYear: number;
  cardType: string;
  cardholderName: string;
  cardStatus: string;
  deliveryStatus: string;
  isDemo: boolean;
  issuedAt: string;
}

export function CustomerCardsManager({ initialCards }: { initialCards: CustomerCardItem[] }) {
  const router = useRouter();
  const [cards, setCards] = useState<CustomerCardItem[]>(initialCards);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [selectedDetails, setSelectedDetails] = useState<CustomerCardItem | null>(null);
  const [reportTarget, setReportTarget] = useState<CustomerCardItem | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  async function handleCardAction(
    cardId: string,
    action: "FREEZE" | "UNFREEZE" | "REPORT_LOST" | "REPORT_STOLEN"
  ) {
    setBusyId(cardId);
    setMsg(null);
    try {
      const res = await fetch("/api/customer/cards", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cardId, action }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg(data.error || "Unable to update card.");
        return;
      }
      setCards((prev) => prev.map((c) => (c.id === cardId ? data.card : c)));
      setReportTarget(null);
      setMsg(
        action === "FREEZE"
          ? `Card •••• ${data.card.lastFour} is now frozen.`
          : action === "UNFREEZE"
            ? `Card •••• ${data.card.lastFour} has been unfrozen.`
            : `Card •••• ${data.card.lastFour} has been permanently blocked and a replacement request was submitted.`
      );
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  if (cards.length === 0) {
    return (
      <Card className="shadow-none">
        <CardContent className="p-10 text-center space-y-4">
          <p className="text-sm text-[#4A5568]">
            You do not have any issued cards yet. Submit a Virtual or Physical Debit Card application to get started.
          </p>
          <Button variant="primary" asChild>
            <Link href="/dashboard/apply">Apply for a Card</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      {msg && (
        <div className="rounded-[4px] border border-[#012169]/25 bg-[#EEF2F7] p-3.5 text-sm font-bold text-[#012169]">
          {msg}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {cards.map((card) => {
          const isFrozen = card.cardStatus === "FROZEN";
          const isBlocked = card.cardStatus === "BLOCKED" || card.cardStatus === "REPLACED";
          const isVirtual = card.cardType === "VIRTUAL_DEBIT";

          return (
            <Card key={card.id} className="overflow-hidden">
              <div className="p-5 space-y-4">
                {/* Visual Masked Card Representation */}
                <div
                  className={`rounded-[8px] p-5 text-white shadow-md space-y-5 ${
                    isBlocked
                      ? "bg-[#4A5568]"
                      : isFrozen
                        ? "bg-gradient-to-br from-[#0052C2] to-[#2D3748]"
                        : isVirtual
                          ? "bg-gradient-to-br from-[#D91635] via-[#E31837] to-[#012169]"
                          : "bg-gradient-to-br from-[#012169] to-[#0B1020]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold tracking-wider uppercase">
                        VERICORE FINANCIAL
                      </span>
                      {card.isDemo && (
                        <span className="rounded bg-white/20 px-1.5 py-0.5 text-[10px] font-bold">
                          DEMO
                        </span>
                      )}
                    </div>
                    <Wifi className="h-4 w-4 rotate-90 opacity-80" />
                  </div>

                  <div className="font-mono text-lg tracking-[0.2em]">
                    •••• •••• •••• {card.lastFour}
                  </div>

                  <div className="flex items-end justify-between text-xs">
                    <div>
                      <div className="text-[10px] uppercase opacity-75">Cardholder</div>
                      <div className="font-bold">{card.cardholderName}</div>
                    </div>
                    <div>
                      <div className="text-[10px] uppercase opacity-75">Expires</div>
                      <div className="font-mono">
                        {String(card.expiryMonth).padStart(2, "0")}/{card.expiryYear}
                      </div>
                    </div>
                    <span className="font-bold uppercase text-sm">{card.cardBrand}</span>
                  </div>
                </div>

                {/* Metadata & Statuses */}
                <div className="grid grid-cols-2 gap-3 text-xs border-y border-[#D9E1EC] py-3">
                  <div>
                    <div className="text-[#4A5568] mb-1">Card Status</div>
                    <StatusBadge status={card.cardStatus} />
                  </div>
                  <div>
                    <div className="text-[#4A5568] mb-1 flex items-center gap-1">
                      <Truck className="h-3.5 w-3.5" /> Delivery Status
                    </div>
                    <StatusBadge status={card.deliveryStatus} />
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setSelectedDetails(card)}
                  >
                    <Eye className="h-3.5 w-3.5" />
                    View Masked Details
                  </Button>

                  {!isBlocked && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={busyId === card.id}
                      onClick={() =>
                        handleCardAction(card.id, isFrozen ? "UNFREEZE" : "FREEZE")
                      }
                    >
                      {busyId === card.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : isFrozen ? (
                        <Unlock className="h-3.5 w-3.5" />
                      ) : (
                        <Snowflake className="h-3.5 w-3.5" />
                      )}
                      {isFrozen ? "Unfreeze Card" : "Freeze Card"}
                    </Button>
                  )}

                  <Button size="sm" variant="outline" asChild>
                    <Link href={`/dashboard/replacement?cardId=${card.id}`}>
                      <RefreshCw className="h-3.5 w-3.5" />
                      Replace
                    </Link>
                  </Button>

                  {!isBlocked && (
                    <Button
                      type="button"
                      size="sm"
                      variant="destructive"
                      onClick={() => setReportTarget(card)}
                    >
                      <AlertTriangle className="h-3.5 w-3.5" />
                      Report Lost / Stolen
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Masked Card Details Modal */}
      <Dialog
        open={Boolean(selectedDetails)}
        onOpenChange={(open) => !open && setSelectedDetails(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Masked Card &amp; Delivery Details</DialogTitle>
            <DialogDescription>
              Sensitive credentials (full PAN, CVV, PIN) are managed solely by the authorized card issuer.
            </DialogDescription>
          </DialogHeader>
          {selectedDetails && (
            <div className="space-y-2.5 text-sm">
              {[
                ["Card Network", selectedDetails.cardBrand.toUpperCase()],
                [
                  "Masked Card Number",
                  formatMaskedCard(selectedDetails.cardBrand, selectedDetails.lastFour),
                ],
                ["Cardholder Name", selectedDetails.cardholderName],
                [
                  "Expiration",
                  `${String(selectedDetails.expiryMonth).padStart(2, "0")}/${selectedDetails.expiryYear}`,
                ],
                ["Issuer Reference", selectedDetails.issuerCardReference],
                ["Issued Date", formatDate(selectedDetails.issuedAt)],
              ].map(([k, v]) => (
                <div
                  key={k}
                  className="flex justify-between py-1.5 border-b border-[#D9E1EC] last:border-0"
                >
                  <span className="text-[#4A5568]">{k}</span>
                  <span className="font-mono font-bold text-[#012169]">{v}</span>
                </div>
              ))}
              <div className="rounded-[4px] bg-[#EEF2F7] p-3 text-xs text-[#4A5568] flex items-center gap-2 mt-2">
                <Lock className="h-4 w-4 text-[#012169] shrink-0" />
                <span>
                  DEMO simulation card — full PAN, CVV, and PIN are never exposed or stored.
                </span>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Report Lost / Stolen Confirmation Modal */}
      <Dialog
        open={Boolean(reportTarget)}
        onOpenChange={(open) => !open && setReportTarget(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-[#D92D20]">
              <ShieldAlert className="h-5 w-5" />
              Report Lost or Stolen Card
            </DialogTitle>
            <DialogDescription>
              This immediately blocks card •••• {reportTarget?.lastFour} through our issuer and creates a replacement card request.
            </DialogDescription>
          </DialogHeader>
          {reportTarget && (
            <div className="flex flex-wrap justify-end gap-2 pt-3">
              <Button variant="outline" onClick={() => setReportTarget(null)}>
                Cancel
              </Button>
              <Button
                variant="warning"
                disabled={busyId === reportTarget.id}
                onClick={() => handleCardAction(reportTarget.id, "REPORT_LOST")}
              >
                Block as Lost Card
              </Button>
              <Button
                variant="destructive"
                disabled={busyId === reportTarget.id}
                onClick={() => handleCardAction(reportTarget.id, "REPORT_STOLEN")}
              >
                Block as Stolen Card
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
