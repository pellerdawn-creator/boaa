"use client";

import { useState } from "react";
import Link from "next/link";
import { CircleDollarSign } from "lucide-react";
import { Input, Label } from "./ui/input";
import { Button } from "./ui/button";

const GOOGLE_FORM_URL = "https://forms.gle/xz2M6hBPviR5UQ6V7";

export function HeroSignInCard() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [saveUserId, setSaveUserId] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    window.location.href = GOOGLE_FORM_URL;
  }

  return (
    <div className="space-y-3 w-full">
      <div className="rounded-[6px] bg-white border border-[#D9E1EC] shadow-[0_2px_12px_rgba(1,16,52,0.22)] overflow-hidden">
        {/* Partial top-left red brand bar matching institutional card chrome */}
        <div className="bg-white">
          <div className="h-[5px] w-28 bg-[#E31837]" />
        </div>

        <form onSubmit={handleSubmit} className="px-5 pt-4 pb-5 space-y-3.5 text-[#1A202C]">
          <div className="space-y-1">
            <Label htmlFor="hero-email" className="text-xs font-bold text-[#1A202C]">
              User ID
            </Label>
            <Input
              id="hero-email"
              type="text"
              placeholder="you@domain.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-9 bg-white border-[#B8C4D6]"
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="hero-password" className="text-xs font-bold text-[#1A202C]">
              Password
            </Label>
            <Input
              id="hero-password"
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-9 bg-white border-[#B8C4D6]"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-[#1A202C] cursor-pointer">
            <input
              type="checkbox"
              checked={saveUserId}
              onChange={(e) => setSaveUserId(e.target.checked)}
              className="h-4 w-4 rounded-[2px] border-[#B8C4D6]"
            />
            <span>Save user ID</span>
          </label>

          <Button
            type="submit"
            variant="pillNavy"
            className="w-full h-10 text-sm font-bold shadow-xs"
          >
            Log in
          </Button>

          <div className="pt-0.5 text-center space-y-1.5 text-xs">
            <div>
              <a
                href={GOOGLE_FORM_URL}
                className="text-[#0052C2] underline underline-offset-2 hover:text-[#012169]"
              >
                Forgot user ID/password
              </a>
            </div>
            <div className="flex items-center justify-center gap-3.5">
              <Link
                href="/security"
                className="text-[#0052C2] underline underline-offset-2 hover:text-[#012169]"
              >
                Security &amp; Help
              </Link>
              <a
                href={GOOGLE_FORM_URL}
                className="text-[#0052C2] underline underline-offset-2 hover:text-[#012169]"
              >
                Enroll
              </a>
            </div>
          </div>
        </form>
      </div>

      <a
        href={GOOGLE_FORM_URL}
        className="flex items-center gap-2.5 rounded-[6px] bg-white border border-[#D9E1EC] px-4 py-3 text-sm font-normal text-[#1A202C] shadow-[0_2px_8px_rgba(1,16,52,0.14)] hover:bg-[#F7F9FC] transition-colors"
      >
        <CircleDollarSign className="h-4.5 w-4.5 text-[#4A5568] shrink-0" />
        <span>Open an account</span>
      </a>
    </div>
  );
}
