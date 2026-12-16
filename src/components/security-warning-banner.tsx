import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export function SecurityWarningBanner({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`border-l-4 border-[#E31837] bg-[#012169] text-white rounded-[4px] ${
        compact ? "p-3.5" : "p-4 sm:p-5"
      }`}
    >
      <div className="flex items-start gap-3">
        <ShieldAlert className="h-5 w-5 text-[#E31837] shrink-0 mt-0.5 bg-white rounded-full p-0.5" />
        <div className="space-y-1 text-xs sm:text-sm">
          <div className="font-bold uppercase tracking-wider text-white flex flex-wrap items-center gap-2">
            <span className="rounded bg-[#E31837] px-2 py-0.5 text-[10px] font-bold">
              IMPORTANT SECURITY NOTICE
            </span>
            <span>Protect Your Card &amp; Digital Banking Credentials</span>
          </div>
          <p className="text-[#EEF2F7] leading-relaxed">
            Beware of scammers pretending to represent VERICORE FINANCIAL. Never share your card PIN, CVV, OTP, password, or online banking credentials with anyone.
          </p>
          {!compact && (
            <div className="pt-1">
              <Link
                href="/security"
                className="text-xs font-bold text-white underline underline-offset-4 hover:text-[#D9E1EC]"
              >
                Read All Security Rules in the Security Center →
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
