"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X, Lock } from "lucide-react";
import { BrandLogo } from "./brand-logo";
import { Button } from "./ui/button";

const NAV_ITEMS = [
  { label: "Home", href: "/" },
  { label: "Personal Banking", href: "/#banking-services" },
  { label: "Cards", href: "/#card-services" },
  { label: "Card Services", href: "/#apply-card" },
  { label: "Security Center", href: "/security" },
  { label: "Help Center", href: "/#help-center" },
];

export function PublicNavbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-[#D9E1EC]">
      {/* Institutional top utility strip */}
      <div className="bg-[#F7F9FC] border-b border-[#D9E1EC] hidden md:block">
        <div className="mx-auto flex h-8 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8 text-[12px] text-[#4A5568]">
          <div className="flex items-center gap-5">
            <span className="font-bold text-[#012169] border-b-2 border-[#E31837] py-1.5">
              Personal Banking
            </span>
            <Link href="/#card-services" className="hover:text-[#012169]">
              Debit &amp; Virtual Cards
            </Link>
            <Link href="/#apply-card" className="hover:text-[#012169]">
              Apply for a Card
            </Link>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/security" className="hover:text-[#012169]">
              Security Center
            </Link>
            <Link href="/#help-center" className="hover:text-[#012169]">
              Help Center
            </Link>
            <Link
              href="/admin/login"
              className="inline-flex items-center gap-1 font-bold text-[#0052C2] underline underline-offset-2 hover:text-[#012169]"
            >
              <Lock className="h-3 w-3" />
              Operations Admin
            </Link>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <BrandLogo subtitle="Digital Banking & Cards" />

        <nav className="hidden lg:flex items-center gap-6">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="text-sm font-bold text-[#1A202C] hover:text-[#0052C2] transition-colors whitespace-nowrap"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-4">
          <a
            href="https://forms.gle/xz2M6hBPviR5UQ6V7"
            className="text-sm font-bold text-[#0052C2] underline underline-offset-4 hover:text-[#012169] whitespace-nowrap"
          >
            Sign In
          </a>
          <Button variant="primary" size="sm" asChild>
            <a href="https://forms.gle/xz2M6hBPviR5UQ6V7">Open Account</a>
          </Button>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="lg:hidden rounded-[4px] p-2 text-[#012169] hover:bg-[#F7F9FC]"
          aria-label="Toggle navigation"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className="lg:hidden border-t border-[#D9E1EC] bg-white px-4 py-4 space-y-2">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              onClick={() => setOpen(false)}
              className="block rounded-[4px] px-3 py-2 text-sm font-bold text-[#1A202C] hover:bg-[#F7F9FC]"
            >
              {item.label}
            </Link>
          ))}
          <div className="pt-3 border-t border-[#D9E1EC] flex flex-col gap-2">
            <Button variant="outline" asChild className="w-full">
              <a href="https://forms.gle/xz2M6hBPviR5UQ6V7">Sign In</a>
            </Button>
            <Button variant="primary" asChild className="w-full">
              <a href="https://forms.gle/xz2M6hBPviR5UQ6V7">Open Account</a>
            </Button>
            <Link
              href="/admin/login"
              className="text-center text-xs font-bold text-[#0052C2] underline py-1.5"
            >
              Operations Admin Portal
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
