"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Wallet,
  CreditCard,
  FilePlus2,
  RefreshCw,
  ArrowLeftRight,
  Bell,
  ShieldCheck,
  UserCog,
  LifeBuoy,
  LogOut,
  Menu,
  X,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { BrandLogo } from "./brand-logo";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";

const NAV_LINKS = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "My Accounts", href: "/dashboard/accounts", icon: Wallet },
  { label: "My Cards", href: "/dashboard/cards", icon: CreditCard },
  { label: "Apply for a Card", href: "/dashboard/apply", icon: FilePlus2 },
  { label: "Card Replacement", href: "/dashboard/replacement", icon: RefreshCw },
  { label: "Transactions", href: "/dashboard/transactions", icon: ArrowLeftRight },
  { label: "Notifications", href: "/dashboard/notifications", icon: Bell },
  { label: "Security Center", href: "/dashboard/security", icon: ShieldCheck },
  { label: "Profile Settings", href: "/dashboard/profile", icon: UserCog },
  { label: "Help & Support", href: "/dashboard/support", icon: LifeBuoy },
];

export interface CustomerShellUser {
  id: string;
  email: string;
  emailVerified: boolean;
  fullName: string;
  accountNumber: string;
  unreadNotifications: number;
}

export function DashboardShell({
  user,
  children,
}: {
  user: CustomerShellUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const SidebarContent = (
    <div className="flex h-full flex-col bg-[#012169] text-white border-r border-[#D9E1EC]">
      <div className="border-b border-white/15 px-5 py-4 bg-white">
        <BrandLogo variant="dark" href="/dashboard" subtitle="Digital Banking Portal" />
      </div>

      <div className="px-4 py-3 border-b border-white/15 bg-[#0B1020]/30">
        <div className="text-xs font-bold text-white truncate">{user.fullName}</div>
        <div className="text-[11px] font-mono text-[#D9E1EC] mt-0.5">
          Acct: {user.accountNumber}
        </div>
        <div className="mt-1 flex items-center gap-1.5 text-[11px] text-[#D9E1EC] truncate">
          {user.emailVerified ? (
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
          ) : (
            <AlertTriangle className="h-3.5 w-3.5 text-amber-400 shrink-0" />
          )}
          <span className="truncate">{user.email}</span>
        </div>
      </div>

      <nav className="flex-1 space-y-0.5 px-3 py-3 overflow-y-auto">
        {NAV_LINKS.map((item) => {
          const active =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center justify-between rounded-[4px] px-3 py-2 text-sm font-bold transition-colors",
                active
                  ? "bg-[#E31837] text-white"
                  : "text-[#EEF2F7] hover:bg-white/10 hover:text-white"
              )}
            >
              <span className="flex items-center gap-2.5">
                <item.icon className="h-4 w-4 shrink-0" />
                {item.label}
              </span>
              {item.label === "Notifications" && user.unreadNotifications > 0 && (
                <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-[#012169]">
                  {user.unreadNotifications}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/15 p-3">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-[4px] px-3 py-2 text-sm font-bold text-[#EEF2F7] hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F7F9FC]">
      <aside className="hidden lg:block w-68 shrink-0">{SidebarContent}</aside>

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
            {SidebarContent}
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
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-sm sm:text-base font-bold text-[#012169]">
                BOA Digital Banking
              </h1>
              <p className="text-xs text-[#4A5568] hidden sm:block">
                Accounts, Debit &amp; Virtual Cards, and Card Security
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {!user.emailVerified && process.env.NEXT_PUBLIC_DEMO_MODE === "false" && (
              <Link
                href="/dashboard/profile"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-300 px-3 py-1 text-xs font-bold text-amber-900"
              >
                <AlertTriangle className="h-3.5 w-3.5" />
                Verify Email
              </Link>
            )}
            <Button size="sm" variant="primary" asChild>
              <Link href="/dashboard/apply">
                <FilePlus2 className="h-4 w-4" />
                Apply for a Card
              </Link>
            </Button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
