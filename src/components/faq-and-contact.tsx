"use client";

import { useState } from "react";
import { ChevronDown, CheckCircle2, Mail, Phone, Building2 } from "lucide-react";
import { Button } from "./ui/button";
import { Input, Label, Textarea } from "./ui/input";
import { Card, CardContent } from "./ui/card";

const FAQS = [
  {
    q: "How do I apply for a Virtual or Physical Debit Card with VERICORE FINANCIAL?",
    a: "Complete the online Card Application Form on the homepage or inside your Customer Dashboard. After banking operations review and approval, your card is issued through our authorized card issuer and immediately visible in My Cards.",
  },
  {
    q: "How quickly can I freeze or replace a lost or stolen card?",
    a: "You can freeze or unfreeze an active card in one click from My Cards. Reporting a card as lost or stolen blocks the card immediately and queues a replacement request.",
  },
  {
    q: "Will VERICORE FINANCIAL ever ask for my Card PIN, CVV, or OTP?",
    a: "No. VERICORE FINANCIAL will never ask you to disclose your card PIN, CVV, or OTP through email, telephone, or social media. Always report suspicious messages to our Security Center.",
  },
  {
    q: "Are full card numbers or CVVs stored or emailed by VERICORE?",
    a: "Never. Only safe issuer references, card network, masked last four digits, and expiration month/year are displayed in dashboards and portals.",
  },
];

export function FaqSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="space-y-2.5">
      {FAQS.map((item, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div
            key={item.q}
            className="rounded-[8px] border border-[#D9E1EC] bg-white overflow-hidden"
          >
            <button
              type="button"
              onClick={() => setOpenIdx(isOpen ? null : idx)}
              className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-bold text-[#012169] hover:bg-[#F7F9FC] cursor-pointer"
            >
              <span className="pr-4">{item.q}</span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-[#0052C2] transition-transform ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </button>
            {isOpen && (
              <div className="border-t border-[#D9E1EC] bg-[#F7F9FC] px-5 py-4 text-sm leading-relaxed text-[#4A5568]">
                {item.a}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function ContactSupportSection() {
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
      <div className="lg:col-span-2 space-y-5">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-[#E31837]">
            Customer Support
          </div>
          <h3 className="mt-1 text-2xl font-bold text-[#012169]">
            Contact Banking Support
          </h3>
          <p className="mt-2 text-sm text-[#4A5568] leading-relaxed">
            Need help with a card application, delivery tracking, or suspicious account activity? Reach our customer operations team.
          </p>
        </div>

        <div className="space-y-3.5 text-sm">
          <div className="flex items-start gap-3">
            <Mail className="h-4 w-4 text-[#012169] mt-1 shrink-0" />
            <div>
              <div className="font-bold text-[#012169]">Customer Support</div>
              <div className="text-[#4A5568]">support@vericore.financial</div>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Phone className="h-4 w-4 text-[#012169] mt-1 shrink-0" />
            <div>
              <div className="font-bold text-[#012169]">24/7 Lost &amp; Stolen Card Desk</div>
              <div className="text-[#4A5568]">+1 (800) 555-0194</div>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Building2 className="h-4 w-4 text-[#012169] mt-1 shrink-0" />
            <div>
              <div className="font-bold text-[#012169]">Headquarters</div>
              <div className="text-[#4A5568]">200 Liberty Financial Plaza, New York, NY</div>
            </div>
          </div>
        </div>
      </div>

      <Card className="lg:col-span-3 shadow-none">
        <CardContent className="p-6">
          {submitted ? (
            <div className="py-8 text-center space-y-3">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-700" />
              <h4 className="text-lg font-bold text-[#012169]">Support Ticket Logged</h4>
              <p className="text-sm text-[#4A5568] max-w-md mx-auto">
                Thank you, {name}. A VERICORE banking specialist will reply to{" "}
                <strong className="text-[#1A202C]">{email}</strong>.
              </p>
              <Button
                variant="outline"
                onClick={() => {
                  setSubmitted(false);
                  setName("");
                  setEmail("");
                  setMessage("");
                }}
              >
                Send Another Inquiry
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="support-name">Full Name</Label>
                  <Input
                    id="support-name"
                    required
                    placeholder="Elena Vance"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="support-email">Email Address</Label>
                  <Input
                    id="support-email"
                    type="email"
                    required
                    placeholder="elena@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="support-msg">How Can We Help?</Label>
                <Textarea
                  id="support-msg"
                  required
                  placeholder="Include your Application Reference (e.g., VC-APP-2026-001) if applicable..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>
              <Button type="submit" variant="primary">
                Submit Support Request
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
