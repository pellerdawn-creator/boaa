"use client";

import { useEffect } from "react";
import { AlertCircle } from "lucide-react";

export function SiteBlockingErrorModal() {
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function blockEscape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
      }
    }

    window.addEventListener("keydown", blockEscape, { capture: true });
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", blockEscape, { capture: true });
    };
  }, []);

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="site-blocking-error-title"
      aria-describedby="site-blocking-error-desc"
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#0B1020]/80 backdrop-blur-[3px] p-4"
    >
      <div className="w-full max-w-md rounded-[8px] border border-[#D9E1EC] bg-white shadow-[0_12px_36px_rgba(11,16,32,0.35)] overflow-hidden text-center">
        <div className="h-1.5 w-full bg-[#E31837]" />
        <div className="p-6 sm:p-8 space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FDECEC] text-[#D92D20]">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h2
            id="site-blocking-error-title"
            className="text-xl font-bold text-[#012169]"
          >
            An Error Occurred
          </h2>
          <p
            id="site-blocking-error-desc"
            className="text-sm text-[#4A5568] leading-relaxed"
          >
            An error occurred. Please check back later.
          </p>
        </div>
      </div>
    </div>
  );
}
