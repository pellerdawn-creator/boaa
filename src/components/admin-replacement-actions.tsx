"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { Button } from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Label, Textarea } from "./ui/input";

export function AdminReplacementActions({ replacementId }: { replacementId: string }) {
  const router = useRouter();
  const [action, setAction] = useState<"ISSUE_REPLACEMENT" | "REJECT" | null>(null);
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!action) return;
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch(`/api/admin/replacements/${replacementId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, reviewNote: note }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to process replacement.");
        return;
      }
      setAction(null);
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <div className="flex gap-2 shrink-0">
        <Button
          size="sm"
          variant="success"
          onClick={() => {
            setNote("");
            setAction("ISSUE_REPLACEMENT");
          }}
        >
          <CheckCircle2 className="h-3.5 w-3.5" />
          Block Old &amp; Issue Replacement
        </Button>
        <Button
          size="sm"
          variant="destructive"
          onClick={() => {
            setNote("");
            setAction("REJECT");
          }}
        >
          <XCircle className="h-3.5 w-3.5" />
          Reject
        </Button>
      </div>

      <Dialog open={Boolean(action)} onOpenChange={(o) => !o && setAction(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {action === "ISSUE_REPLACEMENT"
                ? "Block Previous Card & Issue Replacement"
                : "Reject Replacement Request"}
            </DialogTitle>
            <DialogDescription>
              {action === "ISSUE_REPLACEMENT"
                ? "This blocks the previous card at the issuer and creates a new replacement card with safe issuer metadata."
                : "Record an internal note explaining why this replacement request was declined."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={submit} className="space-y-4">
            {error && (
              <div className="rounded-[4px] border border-[#D92D20]/30 bg-[#FDECEC] p-3 text-xs text-[#D92D20]">
                {error}
              </div>
            )}
            <div className="space-y-1.5">
              <Label>Internal Review Note (min 10 characters)</Label>
              <Textarea
                required
                minLength={10}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Identity verified via phone/email; issuing replacement card..."
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setAction(null)}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant={action === "ISSUE_REPLACEMENT" ? "success" : "destructive"}
                disabled={submitting}
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Confirm
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
