import Link from "next/link";
import { cn } from "@/lib/utils";

export function BrandLogo({
  href = "/",
  variant = "dark",
  subtitle,
  className,
}: {
  href?: string;
  variant?: "dark" | "light";
  subtitle?: string;
  className?: string;
}) {
  const isLight = variant === "light";
  return (
    <Link href={href} className={cn("inline-flex items-center gap-3", className)}>
      {/* Original institutional geometric emblem — red & navy financial bars */}
      <svg
        width="36"
        height="28"
        viewBox="0 0 36 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <path d="M2 22L12 10H18L8 22H2Z" fill={isLight ? "#FFFFFF" : "#012169"} />
        <path d="M11 22L21 10H27L17 22H11Z" fill="#E31837" />
        <path d="M20 22L30 10H35L25 22H20Z" fill={isLight ? "#93C5FD" : "#0052C2"} />
        <rect x="2" y="24" width="32" height="2.2" fill="#E31837" />
      </svg>

      <div className="leading-tight">
        <div
          className={cn(
            "text-[15px] font-bold tracking-[0.04em]",
            isLight ? "text-white" : "text-[#012169]"
          )}
        >
          VERICORE <span className="font-normal">FINANCIAL</span>
        </div>
        <div
          className={cn(
            "text-[10px] font-bold tracking-[0.1em] uppercase",
            isLight ? "text-[#D9E1EC]" : "text-[#4A5568]"
          )}
        >
          {subtitle ?? "Payment & Risk Verification"}
        </div>
      </div>
    </Link>
  );
}
