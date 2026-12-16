import * as React from "react";
import { cn, formatEnumLabel } from "@/lib/utils";

const STATUS_STYLE_MAP: Record<string, string> = {
  APPROVED: "bg-emerald-50 text-emerald-900 border-emerald-300",
  ISSUED: "bg-emerald-50 text-emerald-900 border-emerald-300",
  ACTIVE: "bg-emerald-50 text-emerald-900 border-emerald-300",
  VERIFIED: "bg-emerald-50 text-emerald-900 border-emerald-300",
  DELIVERED: "bg-emerald-50 text-emerald-900 border-emerald-300",
  DIGITAL_READY: "bg-emerald-50 text-emerald-900 border-emerald-300",
  COMPLETED: "bg-emerald-50 text-emerald-900 border-emerald-300",
  SENT: "bg-emerald-50 text-emerald-900 border-emerald-300",
  SIMULATED: "bg-[#EEF2F7] text-[#0052C2] border-[#B8C4D6]",
  SHIPPED: "bg-[#EEF2F7] text-[#012169] border-[#B8C4D6]",
  PROCESSING: "bg-[#EEF2F7] text-[#0052C2] border-[#B8C4D6]",
  PENDING_DELIVERY: "bg-[#EEF2F7] text-[#0052C2] border-[#B8C4D6]",
  LOW: "bg-emerald-50 text-emerald-900 border-emerald-300",
  MEDIUM: "bg-amber-50 text-amber-900 border-amber-300",
  HIGH: "bg-orange-50 text-orange-900 border-orange-300",
  CRITICAL: "bg-[#FDECEC] text-[#D92D20] border-[#F5B5B0]",
  PENDING_REVIEW: "bg-amber-50 text-amber-900 border-amber-300",
  PENDING: "bg-[#F7F9FC] text-[#4A5568] border-[#D9E1EC]",
  FROZEN: "bg-sky-50 text-sky-900 border-sky-300",
  ADDITIONAL_INFO_REQUIRED: "bg-amber-50 text-amber-900 border-amber-300",
  ESCALATED: "bg-[#EEF2F7] text-[#012169] border-[#012169]/30",
  FLAGGED: "bg-orange-50 text-orange-900 border-orange-300",
  PREVIOUS_CARD_BLOCKED: "bg-orange-50 text-orange-900 border-orange-300",
  BLOCKED: "bg-[#FDECEC] text-[#D92D20] border-[#F5B5B0]",
  REPLACED: "bg-[#F7F9FC] text-[#4A5568] border-[#D9E1EC]",
  RESTRICTED: "bg-[#FDECEC] text-[#D92D20] border-[#F5B5B0]",
  REJECTED: "bg-[#FDECEC] text-[#D92D20] border-[#F5B5B0]",
  DECLINED: "bg-[#FDECEC] text-[#D92D20] border-[#F5B5B0]",
};

export function StatusBadge({
  status,
  className,
  children,
}: {
  status?: string | null;
  className?: string;
  children?: React.ReactNode;
}) {
  const key = (status ?? "").toUpperCase();
  const styles =
    STATUS_STYLE_MAP[key] ?? "bg-[#F7F9FC] text-[#4A5568] border-[#D9E1EC]";
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold tracking-wide uppercase whitespace-nowrap",
        styles,
        className
      )}
    >
      {children ?? formatEnumLabel(status)}
    </span>
  );
}
