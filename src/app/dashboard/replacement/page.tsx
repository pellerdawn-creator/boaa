"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, RefreshCw, AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import { formatDateTime, formatMaskedCard } from "@/lib/utils";

interface CardOption {
  id: string;
  cardBrand: string;
  lastFour: string;
  cardStatus: string;
  cardType: string;
}

interface ReplacementItem {
  id: string;
  reason: string;
  status: string;
  reviewNote: string | null;
  createdAt: string;
  previousCard: CardOption;
}

export default function CardReplacementPage() {
  const [cards, setCards] = useState<CardOption[]>([]);
  const [replacements, setReplacements] = useState<ReplacementItem[]>([]);
  const [previousCardId, setPreviousCardId] = useState("");
  const [reason, setReason] = useState("LOST_CARD");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/customer/cards")
      .then((r) => r.json())
      .then((data) => {
        const c: CardOption[] = data.cards || [];
        setCards(c);
        setReplacements(data.replacements || []);
        if (c.length > 0) setPreviousCardId(c[0].id);
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/customer/replacements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ previousCardId, reason }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit replacement request.");
        return;
      }
      setSuccess(
        "Replacement request submitted. Our banking operations team will verify your identity, block the previous card, and issue your replacement."
      );
      const refreshed = await fetch("/api/customer/cards").then((r) => r.json());
      setReplacements(refreshed.replacements || []);
    } catch {
      setError("Network error submitting replacement request.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-2xl font-bold text-[#012169]">Card Replacement</h2>
        <p className="text-sm text-[#4A5568]">
          Request a replacement for a lost, stolen, damaged, expired, or compromised card.
        </p>
      </div>

      <Card className="overflow-hidden">
        <div className="h-1.5 w-full bg-[#E31837]" />
        <CardHeader className="border-b border-[#D9E1EC]">
          <CardTitle className="flex items-center gap-2">
            <RefreshCw className="h-4 w-4 text-[#E31837]" />
            Request Card Replacement
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          {loading ? (
            <Loader2 className="h-6 w-6 animate-spin text-[#0052C2]" />
          ) : cards.length === 0 ? (
            <p className="text-sm text-[#4A5568]">
              You have no issued cards available for replacement.
            </p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="flex items-center gap-2 rounded-[4px] border border-[#D92D20]/30 bg-[#FDECEC] p-3 text-xs text-[#D92D20]">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}
              {success && (
                <div className="flex items-center gap-2 rounded-[4px] border border-emerald-300 bg-emerald-50 p-3 text-xs text-emerald-900">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{success}</span>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Select Card to Replace</Label>
                  <select
                    value={previousCardId}
                    onChange={(e) => setPreviousCardId(e.target.value)}
                    className="flex h-10 w-full rounded-[4px] border border-[#B8C4D6] bg-white px-3 text-sm"
                  >
                    {cards.map((c) => (
                      <option key={c.id} value={c.id}>
                        {formatMaskedCard(c.cardBrand, c.lastFour)} ({c.cardStatus})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label>Replacement Reason</Label>
                  <select
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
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
              </div>

              <Button type="submit" variant="primary" disabled={submitting}>
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Submit Replacement Request
              </Button>
            </form>
          )}
        </CardContent>
      </Card>

      <Card className="shadow-none">
        <CardHeader className="border-b border-[#D9E1EC]">
          <CardTitle>Replacement History ({replacements.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {replacements.length === 0 ? (
            <div className="p-6 text-sm text-[#4A5568]">No replacement requests yet.</div>
          ) : (
            <div className="divide-y divide-[#D9E1EC]">
              {replacements.map((r) => (
                <div key={r.id} className="p-4 flex items-center justify-between gap-4 text-sm">
                  <div>
                    <div className="font-bold text-[#012169] font-mono">
                      {formatMaskedCard(r.previousCard.cardBrand, r.previousCard.lastFour)}
                    </div>
                    <div className="text-xs text-[#4A5568]">
                      Reason: {r.reason.replaceAll("_", " ")} • {formatDateTime(r.createdAt)}
                    </div>
                  </div>
                  <StatusBadge status={r.status} />
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
