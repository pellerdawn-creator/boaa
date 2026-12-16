"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  FilePlus2,
  FolderKanban,
  RefreshCw,
  CreditCard,
  Clock,
  CheckCircle2,
  XCircle,
  ShieldAlert,
  Mail,
  ScrollText,
  Settings,
  LogOut,
  Menu,
  X,
  ShieldCheck,
} from "lucide-react";
import { BrandLogo } from "./brand-logo";
import { cn } from "@/lib/utils";

const ADMIN_NAV = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard, matchFilter: null },
  { label: "Customers", href: "/admin/customers", icon: Users, matchFilter: null },
  { label: "New Applications", href: "/admin/applications?filter=new", icon: FilePlus2, matchFilter: "new" },
  { label: "Card Applications", href: "/admin/applications", icon: FolderKanban, matchFilter: "all" },
  { label: "Replacement Requests", href: "/admin/replacements", icon: RefreshCw, matchFilter: null },
  { label: "Issued Cards", href: "/admin/issued-cards", icon: CreditCard, matchFilter: null },
  { label: "Pending Review", href: "/admin/applications?filter=pending", icon: Clock, matchFilter: "pending" },
  { label: "Approved Applications", href: "/admin/applications?filter=approved", icon: CheckCircle2, matchFilter: "approved" },
  { label: "Rejected Applications", href: "/admin/applications?filter=rejected", icon: XCircle, matchFilter: "rejected" },
  { label: "Security Alerts", href: "/admin/security-alerts", icon: ShieldAlert, matchFilter: null },
  { label: "Email Center", href: "/admin/emails", icon: Mail, matchFilter: null },
  { label: "Audit Logs", href: "/admin/logs", icon: ScrollText, matchFilter: null },
  { label: "Settings", href: "/admin/settings", icon: Settings, matchFilter: null },
];

export function AdminShell({
  adminEmail,
  children,
}: {
  adminEmail: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const currentFilter = searchParams.get("filter");

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  const Sidebar = (
    <div className="flex h-full flex-col bg-[#0B1020] text-white border-r border-[#D9E1EC]">
      <div className="border-b border-[#D9E1EC] px-5 py-4 bg-white">
        <BrandLogo variant="dark" href="/admin" subtitle="Banking Operations Admin" />
      </div>

      <div className="px-4 py-3 border-b border-white/15 bg-[#012169]">
        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
          <ShieldCheck className="h-3.5 w-3.5" />
          MFA Verified Officer
        </div>
        <div className="mt-0.5 text-xs text-white truncate font-mono">{adminEmail}</div>
      </div>

      <nav className="flex-1 space-y-0.5 px-3 py-3 overflow-y-auto">
        {ADMIN_NAV.map((item) => {
          let active = false;
          if (item.href === "/admin") {
            active = pathname === "/admin";
          } else if (item.matchFilter) {
            active =
              pathname === "/admin/applications" &&
              (item.matchFilter === "all"
                ? !currentFilter || currentFilter === "all"
                : currentFilter === item.matchFilter);
          } else {
            active = pathname.startsWith(item.href);
          }

          return (
            <Link
              key={item.label}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-2.5 rounded-[4px] px-3 py-2 text-sm font-bold transition-colors",
                active
                  ? "bg-[#E31837] text-white"
                  : "text-[#D9E1EC] hover:bg-white/10 hover:text-white"
              )}
            >
              <item.icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/15 p-3">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-[4px] px-3 py-2 text-sm font-bold text-[#D9E1EC] hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F7F9FC]">
      <aside className="hidden lg:block w-68 shrink-0">{Sidebar}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <div className="relative w-72 max-w-[85vw] h-full z-10">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-4 rounded-[4px] p-1.5 text-[#012169] hover:bg-[#EEF2F7]"
            >
              <X className="h-5 w-5" />
            </button>
            {Sidebar}
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#D9E1EC] bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-[4px] p-2 text-[#012169] hover:bg-[#F7F9FC]"
              aria-label="Open admin menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-sm sm:text-base font-bold text-[#012169]">
                VERICORE Banking Operations &amp; Card Issuance
              </h1>
              <p className="text-xs text-[#4A5568] hidden sm:block">
                Card Application Review, Authorized Issuance &amp; Security Controls
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <Link
              href="/admin/emails"
              className="rounded-[4px] border border-[#B8C4D6] bg-white px-3.5 py-2 font-bold text-[#0052C2] underline hover:bg-[#F7F9FC]"
            >
              Email Center
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
