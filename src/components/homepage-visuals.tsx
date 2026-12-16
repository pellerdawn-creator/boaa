import { Lock, ShieldCheck } from "lucide-react";

export type CardTheme = "red" | "silver" | "blue" | "white";

export function ShowcaseCardArt({
  theme,
  badge,
  networkType,
}: {
  theme: CardTheme;
  badge?: string;
  networkType: "visa" | "mastercard";
}) {
  const styles: Record<CardTheme, string> = {
    red: "bg-gradient-to-br from-[#DA122F] via-[#E31837] to-[#98081F] text-white",
    silver:
      "bg-gradient-to-br from-[#CBD5E1] via-[#94A3B8] to-[#64748B] text-white border border-white/25",
    blue: "bg-gradient-to-br from-[#0057C8] via-[#012A7A] to-[#01184B] text-white",
    white:
      "bg-gradient-to-br from-[#FFFFFF] via-[#F8FAFC] to-[#E2E8F0] text-[#1A202C] border border-[#CBD5E1]",
  };

  const wordColor = theme === "white" ? "text-[#4A5568]" : "text-white/90";
  const barColor1 = theme === "white" ? "#94A3B8" : "#FFFFFF";
  const barColor2 = theme === "red" ? "#FCA5A5" : theme === "white" ? "#E31837" : "#E31837";

  return (
    <div
      className={`relative w-full aspect-[1.586/1] rounded-[8px] p-3.5 shadow-[0_10px_24px_rgba(1,16,52,0.42)] flex flex-col justify-between overflow-hidden ${styles[theme]}`}
    >
      {/* Subtle geometric facet light sheen matching institutional debit cards */}
      <svg
        viewBox="0 0 320 200"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <polygon points="0,120 190,0 265,0 45,200 0,200" fill="white" fillOpacity="0.22" />
        <polygon points="150,200 320,45 320,160 250,200" fill="white" fillOpacity="0.14" />
      </svg>

      {badge && (
        <div className="absolute top-0 left-0 z-10 bg-[#012169] px-2.5 py-1 text-[9px] font-bold tracking-wider uppercase text-white">
          {badge}
        </div>
      )}

      {/* Top row: Contactless wave right */}
      <div className="relative z-10 flex items-center justify-end">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M8.5 16.5C10.5 14 10.5 10 8.5 7.5M12 18.5C15 14.8 15 9.2 12 5.5M15.5 20.5C19.5 15.6 19.5 8.4 15.5 3.5"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            opacity="0.75"
          />
        </svg>
      </div>

      {/* Middle row: EMV Chip + VERICORE geometric mark */}
      <div className="relative z-10 flex items-center justify-between my-auto pt-1">
        {/* Realistic etched EMV chip */}
        <svg width="32" height="24" viewBox="0 0 36 27" fill="none" aria-hidden="true">
          <rect
            x="0.75"
            y="0.75"
            width="34.5"
            height="25.5"
            rx="4"
            fill={theme === "white" ? "#E2E8F0" : "#E5E7EB"}
            stroke={theme === "white" ? "#94A3B8" : "#9CA3AF"}
            strokeWidth="1"
          />
          <path
            d="M12 1V26M24 1V26M1 9H12M24 9H35M1 18H12M24 18H35"
            stroke="#6B7280"
            strokeWidth="0.9"
          />
          <rect x="12" y="9" width="12" height="9" rx="1.5" stroke="#6B7280" strokeWidth="0.9" />
        </svg>

        {/* Centered-right institutional stripe crest */}
        <svg width="46" height="28" viewBox="0 0 46 28" fill="none" aria-hidden="true">
          <path d="M4 22L16 8H23L11 22H4Z" fill={barColor1} fillOpacity="0.92" />
          <path d="M14 22L26 8H33L21 22H14Z" fill={barColor2} fillOpacity="0.95" />
          <path d="M24 22L36 8H42L30 22H24Z" fill={barColor1} fillOpacity="0.7" />
        </svg>
      </div>

      {/* Bottom row: VERICORE FINANCIAL + Network Mark */}
      <div className="relative z-10 flex items-end justify-between">
        <div>
          <div className={`text-[9px] font-bold tracking-[0.14em] uppercase ${wordColor}`}>
            VERICORE FINANCIAL
          </div>
          <div className="text-[8px] font-bold tracking-wider uppercase opacity-75">
            DEMO DEBIT
          </div>
        </div>

        {networkType === "visa" ? (
          <div className="text-right leading-none">
            <span className="text-sm font-black italic tracking-tight">VISA</span>
            <div className="text-[7px] uppercase tracking-wider opacity-80">Debit</div>
          </div>
        ) : (
          <div className="flex items-center" aria-label="Mastercard network mark">
            <span className="h-5 w-5 rounded-full bg-[#EB001B] inline-block" />
            <span className="-ml-2 h-5 w-5 rounded-full bg-[#F79E1B] inline-block opacity-90" />
          </div>
        )}
      </div>
    </div>
  );
}

export function MobileBankingPhoneMockup() {
  return (
    <div className="relative mx-auto w-[210px] sm:w-[230px] select-none">
      {/* Smartphone shell */}
      <div className="rounded-[24px] border-[5px] border-[#0B1020] bg-white shadow-[0_14px_34px_rgba(1,16,52,0.38)] overflow-hidden">
        {/* Top notch */}
        <div className="flex items-center justify-center bg-white pt-2 pb-1">
          <div className="h-1.5 w-14 rounded-full bg-[#D9E1EC]" />
        </div>

        <div className="px-3.5 pb-4 pt-1 space-y-2.5 text-[#1A202C]">
          <div className="flex items-center justify-between text-[10px] text-[#4A5568]">
            <span className="font-bold text-[#012169]">VERICORE APP</span>
            <span className="rounded bg-[#EEF2F7] px-1.5 py-0.5 font-bold text-[#012169]">
              DEMO
            </span>
          </div>

          <div className="rounded-[6px] bg-[#F7F9FC] border border-[#D9E1EC] p-2.5">
            <div className="text-[10px] text-[#4A5568]">Digital Checking</div>
            <div className="text-base font-bold text-[#012169] mt-0.5">Active • $4,820.00</div>
          </div>

          <div className="space-y-1.5 text-[10px]">
            <div className="font-bold text-[#012169]">Recent Activity</div>
            <div className="flex items-center justify-between border-b border-[#EEF2F7] pb-1">
              <span>Virtual Debit •••• 4821</span>
              <span className="font-bold text-[#0F766E]">Active</span>
            </div>
            <div className="flex items-center justify-between border-b border-[#EEF2F7] pb-1">
              <span>Direct Deposit</span>
              <span className="font-bold text-[#0F766E]">+$1,250</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Instant Card Lock</span>
              <span className="font-bold text-[#0052C2]">Protected</span>
            </div>
          </div>
        </div>
      </div>

      {/* Floating crimson card accent peeking top-right like reference banner */}
      <div className="hidden sm:flex absolute -right-6 top-8 w-28 aspect-[1.58/1] rounded-[6px] bg-gradient-to-br from-[#E31837] to-[#98081F] p-2 text-white shadow-lg flex-col justify-between border border-white/25">
        <div className="h-2.5 w-3.5 rounded-[2px] bg-amber-200/80" />
        <div className="text-[8px] font-bold tracking-wider uppercase">VERICORE •••• 4821</div>
      </div>
    </div>
  );
}

export function FeatureOutlineIcon({
  kind,
}: {
  kind: "card-navy" | "checking-red" | "alerts-red" | "vericore-lockup";
}) {
  if (kind === "card-navy") {
    return (
      <svg width="56" height="40" viewBox="0 0 56 40" fill="none" aria-hidden="true">
        <rect
          x="2"
          y="4"
          width="52"
          height="32"
          rx="4"
          stroke="#012169"
          strokeWidth="2.2"
        />
        <rect x="8" y="10" width="9" height="7" rx="1.5" stroke="#012169" strokeWidth="1.8" />
        <line x1="8" y1="26" x2="18" y2="26" stroke="#012169" strokeWidth="2.2" />
        <line x1="22" y1="26" x2="32" y2="26" stroke="#012169" strokeWidth="2.2" />
        <line x1="36" y1="26" x2="46" y2="26" stroke="#012169" strokeWidth="2.2" />
      </svg>
    );
  }

  if (kind === "checking-red") {
    return (
      <svg width="56" height="40" viewBox="0 0 56 40" fill="none" aria-hidden="true">
        <rect
          x="2"
          y="4"
          width="52"
          height="32"
          rx="2"
          stroke="#E31837"
          strokeWidth="2.2"
        />
        <line x1="8" y1="15" x2="26" y2="15" stroke="#E31837" strokeWidth="2" />
        <rect x="33" y="11" width="14" height="7" stroke="#E31837" strokeWidth="1.8" />
        <line x1="8" y1="26" x2="47" y2="26" stroke="#E31837" strokeWidth="1.8" />
      </svg>
    );
  }

  if (kind === "alerts-red") {
    return (
      <svg width="42" height="42" viewBox="0 0 44 44" fill="none" aria-hidden="true">
        <path
          d="M22 6C15.4 6 11 10.8 11 17.5V25.5L7.5 31.5H36.5L33 25.5V17.5C33 10.8 28.6 6 22 6Z"
          stroke="#E31837"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M17.5 32C17.8 34.8 19.7 36.5 22 36.5C24.3 36.5 26.2 34.8 26.5 32"
          stroke="#E31837"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <div className="min-h-[42px] flex flex-col justify-center">
      <div className="flex items-center gap-2">
        <span className="text-[19px] font-bold tracking-[0.06em] text-[#012169] leading-none">
          VERICORE
        </span>
        <ShieldCheck className="h-6 w-6 text-[#012169]" />
      </div>
      <div className="mt-1 flex items-center gap-1 text-[9px] font-bold tracking-[0.14em] uppercase text-[#012169]">
        <Lock className="h-2.5 w-2.5 text-[#E31837]" />
        <span>CARD PROTECTION SERVICES</span>
      </div>
    </div>
  );
}
