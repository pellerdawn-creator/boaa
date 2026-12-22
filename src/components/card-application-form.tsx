"use client";

import { ExternalLink, FileText, ShieldCheck } from "lucide-react";
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { SecurityWarningBanner } from "./security-warning-banner";

const GOOGLE_FORM_SHORT_URL = "https://forms.gle/xz2M6hBPviR5UQ6V7";
const GOOGLE_FORM_EMBED_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLSczkLg1HuHSsfaFzcOIngbxkd6r8TGuIlhLtJK2bFfE2INZXQ/viewform?embedded=true";

export function CardApplicationForm({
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
  return (
    <div className="space-y-4">
      <Card className="overflow-hidden border-[#D9E1EC] bg-white">
        <div className="h-1.5 w-full bg-[#E31837]" />
        <CardContent className="p-0">
          {/* Institutional Header Strip */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D9E1EC] bg-[#F7F9FC] px-6 py-4">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[4px] bg-[#012169] text-white">
                <FileText className="h-4.5 w-4.5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#012169]">
                  VERICORE Card Application Form
                </h3>
                <p className="text-xs text-[#4A5568]">
                  Complete the official Google Form below or open it directly in a full browser tab.
                </p>
              </div>
            </div>

            <Button variant="primary" size="sm" asChild className="shrink-0">
              <a
                href={GOOGLE_FORM_SHORT_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open Form in New Tab
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </Button>
          </div>

          {/* Embedded Google Form */}
          <div className="w-full bg-white">
            <iframe
              src={GOOGLE_FORM_EMBED_URL}
              title="VERICORE FINANCIAL Card Application Form"
              width="100%"
              height={compact ? 720 : 880}
              className="w-full border-0 block"
            >
              Loading…
            </iframe>
          </div>

          {/* Helpful Fallback Bar if Google requires Sign-In / Blocks Third-Party Cookies */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-[#D9E1EC] bg-[#F7F9FC] px-6 py-3.5 text-xs text-[#4A5568]">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#012169] shrink-0" />
              <span>
                Having trouble viewing the embedded form? Use the direct secure link to submit your response.
              </span>
            </div>
            <a
              href={GOOGLE_FORM_SHORT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-[#0052C2] underline underline-offset-2 hover:text-[#012169] shrink-0"
            >
              {GOOGLE_FORM_SHORT_URL}
            </a>
          </div>
        </CardContent>
      </Card>

      <SecurityWarningBanner compact />
    </div>
  );
}
