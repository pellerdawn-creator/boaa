export function DemoModeBanner() {
  const isDemo = process.env.NEXT_PUBLIC_DEMO_MODE !== "false";
  if (!isDemo) return null;

  return (
    <div className="bg-[#0B1020] text-white border-b border-[#2D3748] px-4 py-1.5 text-xs">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center rounded-full bg-[#E31837] px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase text-white">
            DEMO
          </span>
          <span className="text-[#EEF2F7]">
            VERICORE FINANCIAL Digital Banking Portfolio Environment — Simulated cards &amp; balances are clearly marked DEMO.
          </span>
        </div>
        <div className="hidden md:flex items-center gap-3 text-[11px] text-[#B8C4D6]">
          <span>Customer: elena.vance@vericore-demo.com</span>
          <span>|</span>
          <span>Admin: /admin</span>
        </div>
      </div>
    </div>
  );
}
