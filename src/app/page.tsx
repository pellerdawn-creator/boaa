import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Lock,
  RefreshCw,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { PublicNavbar } from "@/components/public-navbar";
import { PublicFooter } from "@/components/public-footer";
import { HeroSignInCard } from "@/components/hero-signin-card";
import {
  FeatureOutlineIcon,
  MobileBankingPhoneMockup,
  ShowcaseCardArt,
  type CardTheme,
} from "@/components/homepage-visuals";
import { CardApplicationForm } from "@/components/card-application-form";
import { SecurityWarningBanner } from "@/components/security-warning-banner";
import { Button } from "@/components/ui/button";
import { ContactSupportSection, FaqSection } from "@/components/faq-and-contact";

const CARD_SHOWCASE: {
  metric: string;
  subMetric: string;
  caption: string;
  title: string;
  ctaLine1: string;
  ctaLine2: string;
  theme: CardTheme;
  networkType: "visa" | "mastercard";
  badge?: string;
  href: string;
}[] = [
  {
    metric: "0%",
    subMetric: "issuance fee",
    caption: "Instant digital ready.",
    title: "Virtual Debit Card",
    ctaLine1: "$0 Issuance",
    ctaLine2: "online activation offer",
    theme: "red",
    networkType: "visa",
    href: "#apply-card",
  },
  {
    metric: "1.5%",
    subMetric: "rewards value",
    caption: "No annual fee.",
    title: "Physical Debit Card",
    ctaLine1: "Physical Delivery",
    ctaLine2: "Standard or Express mail",
    theme: "silver",
    networkType: "visa",
    badge: "POPULAR CHOICE",
    href: "#apply-card",
  },
  {
    metric: "24/7",
    subMetric: "card freeze shield",
    caption: "No annual fee.",
    title: "Digital Banking Plus",
    ctaLine1: "Instant Card Lock",
    ctaLine2: "protected debit control",
    theme: "blue",
    networkType: "visa",
    href: "/dashboard",
  },
  {
    metric: "$0",
    subMetric: "replacement fee",
    caption: "Lost or stolen cover.",
    title: "Replacement Card",
    ctaLine1: "Rapid Replacement",
    ctaLine2: "authorized issuer reissue",
    theme: "white",
    networkType: "mastercard",
    href: "#apply-card",
  },
];

const FEATURE_STRIP: {
  icon: "card-navy" | "checking-red" | "alerts-red" | "vericore-lockup";
  headingColor: string;
  title: string;
  body: string;
  linkLabel: string;
  href: string;
}[] = [
  {
    icon: "card-navy",
    headingColor: "text-[#C41230]",
    title: "Instant virtual card issuance",
    body: "Apply online and unlock a virtual debit card for digital payments immediately after operations review.",
    linkLabel: "Apply now",
    href: "#apply-card",
  },
  {
    icon: "checking-red",
    headingColor: "text-[#C41230]",
    title: "Choose a digital account that’s right for you",
    body: "Our digital accounts provide easy-to-use card controls, clear transaction logs, and account status tools.",
    linkLabel: "Open an account",
    href: "/register",
  },
  {
    icon: "alerts-red",
    headingColor: "text-[#C41230]",
    title: "Custom security & email alerts",
    body: "With real-time notifications, track application decisions, card issuance updates, and card freeze status.",
    linkLabel: "Visit Security Center",
    href: "/security",
  },
  {
    icon: "vericore-lockup",
    headingColor: "text-[#012169]",
    title: "Solutions built around you",
    body: "VERICORE combines dedicated banking operations review and authorized issuer protection for every card.",
    linkLabel: "Get started",
    href: "#apply-card",
  },
];

const GOAL_PILLARS = [
  {
    accent: "bg-[#E31837]",
    title: "Everyday Digital Spending",
    description:
      "Open a digital banking account and manage virtual cards for subscriptions, ecommerce, and bill payments without exposing your primary account.",
    points: ["Real-time status tracking", "Zero PIN or CVV disclosure", "Unified customer dashboard"],
    cta: "Open Account",
    href: "/register",
  },
  {
    accent: "bg-[#012169]",
    title: "Physical & Contactless Debit",
    description:
      "Order a chip-enabled physical debit card delivered directly to your preferred destination with straightforward status visibility.",
    points: ["Standard or Express dispatch", "Masked card number protection", "24/7 digital freeze toggle"],
    cta: "Apply for a Card",
    href: "#apply-card",
  },
  {
    accent: "bg-[#0052C2]",
    title: "Rapid Lost-Card Replacement",
    description:
      "Report a lost, stolen, damaged, or expired card in seconds. Our team blocks prior credentials and queues an authorized issuer reissue.",
    points: ["Immediate card block", "Verified replacement tracking", "Automated email updates"],
    cta: "Replacement Workflow",
    href: "/dashboard/replacement",
  },
];

const PROCESS_STEPS = [
  {
    step: "01",
    title: "Submit Card Request",
    body: "Choose Virtual Debit, Physical Debit, or Card Replacement directly on our homepage or customer portal.",
  },
  {
    step: "02",
    title: "Operations Review",
    body: "Banking administrators review identity and application details to protect customers from unauthorized requests.",
  },
  {
    step: "03",
    title: "Authorized Issuance",
    body: "Approved requests route to the configured card issuer, returning masked card metadata and an issuer reference.",
  },
  {
    step: "04",
    title: "Manage & Freeze",
    body: "View masked card details in My Cards, toggle card freezes in one click, or trigger replacement anytime.",
  },
];

const CARD_COMPARE_ROWS = [
  {
    feature: "Best For",
    virtual: "Immediate online purchases & subscriptions",
    physical: "In-person retail, ATM, & everyday tap-to-pay",
    replacement: "Lost, stolen, damaged, or expired existing cards",
  },
  {
    feature: "Issuance Timeline",
    virtual: "Instant upon operations approval",
    physical: "Dispatched via Standard or Express mail",
    replacement: "Priority review + prior card block",
  },
  {
    feature: "Annual / Issuance Fee",
    virtual: "$0 (Demo Portfolio Tier)",
    physical: "$0 (Demo Portfolio Tier)",
    replacement: "$0 protection coverage",
  },
  {
    feature: "Card Controls",
    virtual: "1-click Freeze / Unfreeze & status alerts",
    physical: "1-click Freeze / Unfreeze & delivery tracking",
    replacement: "Immediate legacy card deactivation",
  },
  {
    feature: "Credential Security",
    virtual: "Never stores raw CVV, PIN, or full PAN",
    physical: "Masked PAN display & issuer-managed PIN",
    replacement: "Safe metadata review only",
  },
];

const INSIGHTS_ARTICLES = [
  {
    category: "Security Center",
    title: "7 Essential Rules to Keep Your PIN, CVV, and OTP Safe",
    summary:
      "Learn how legitimate financial institutions communicate—and why VERICORE never requests sensitive security codes by email or phone.",
    href: "/security",
    linkText: "Read security guidelines",
  },
  {
    category: "Card Education",
    title: "Virtual Debit Cards vs. Physical Debit Cards",
    summary:
      "Compare instant virtual issuance for online transactions against chip-and-contactless physical debit cards for travel and retail.",
    href: "#card-services",
    linkText: "Compare card options",
  },
  {
    category: "Card Services",
    title: "What to Do Immediately If Your Card Is Lost or Stolen",
    summary:
      "Freeze your card in one click inside My Cards and submit an authorized replacement request backed by operations verification.",
    href: "#apply-card",
    linkText: "Start replacement request",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <PublicNavbar />

      {/* 1. SIGNATURE BANK OF AMERICA-STYLE SPLIT BLUE HERO */}
      <section className="bg-[linear-gradient(108deg,#012169_0%,#01328B_48%,#004BB8_100%)] text-white border-b border-[#D9E1EC]">
        <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8 lg:py-9">
          <div className="grid grid-cols-1 gap-7 lg:grid-cols-12 lg:items-start">
            {/* Left Floating Sign-In Card + Open Account Box */}
            <div className="lg:col-span-3">
              <HeroSignInCard />
            </div>

            {/* Right Editorial Headline + 4-Card Visual Showcase */}
            <div className="lg:col-span-9 space-y-5">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <h1 className="text-[26px] sm:text-[32px] font-normal tracking-tight text-white leading-tight">
                    Choose the card that works for you
                  </h1>
                  <p className="mt-1 text-sm text-[#DCE7F9] max-w-2xl">
                    Your Money. Your Card. Your Digital Bank. — Banking Made Simple. Secure. Digital.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <Button variant="primary" size="sm" asChild>
                    <Link href="#apply-card">Get Started</Link>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="bg-white/95 text-[#012169] border-white hover:bg-white"
                    asChild
                  >
                    <Link href="#card-services">Explore Card Services</Link>
                  </Button>
                </div>
              </div>

              {/* 4-Column Card & Digital Banking Lineup */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 pt-1">
                {CARD_SHOWCASE.map((tier) => (
                  <div key={tier.title} className="flex flex-col items-center text-center">
                    {/* Large slender white metric display */}
                    <div className="mb-3 space-y-0.5">
                      <div className="text-[38px] sm:text-[44px] font-light tracking-tight text-white leading-none">
                        {tier.metric}
                      </div>
                      <div className="text-xs font-normal text-[#EEF2F7]">{tier.subMetric}</div>
                      <div className="text-xs font-normal text-white mt-0.5">{tier.caption}</div>
                    </div>

                    <ShowcaseCardArt
                      theme={tier.theme}
                      badge={tier.badge}
                      networkType={tier.networkType}
                    />

                    <div className="mt-2.5 mb-2 text-xs font-normal text-white">{tier.title}</div>

                    <Link
                      href={tier.href}
                      className="w-full min-h-[54px] flex flex-col items-center justify-center rounded-[4px] bg-white border border-[#D9E1EC] px-3 py-2 text-center shadow-xs hover:bg-[#F7F9FC] transition-colors"
                    >
                      <span className="text-xs font-bold text-[#0052C2] underline underline-offset-2 leading-snug">
                        {tier.ctaLine1}
                      </span>
                      <span className="text-[11px] font-bold text-[#0052C2] underline underline-offset-2 leading-snug">
                        {tier.ctaLine2}
                      </span>
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SPLIT 2-COLUMN PROMO BANNER (Mobile App + Card Protection) */}
      <section className="bg-white py-5 border-b border-[#D9E1EC]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {/* Left Blue Mobile Banking Banner */}
            <div className="relative overflow-hidden rounded-[6px] bg-[linear-gradient(125deg,#012E8A_0%,#0052C2_58%,#1371E8_100%)] p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-5">
              <div className="w-full sm:w-[54%] rounded-[4px] bg-white p-5 shadow-md space-y-2.5 z-10">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#E31837]">
                  VERICORE Mobile &amp; Web
                </div>
                <h2 className="text-lg font-bold text-[#012169] leading-snug">
                  Banking Made Simple. Secure. Digital.
                </h2>
                <p className="text-xs text-[#4A5568] leading-relaxed">
                  Check balances, monitor card issuance status, and freeze or unfreeze cards in real time from one secure account hub.
                </p>
                <div className="pt-1 flex flex-wrap items-center gap-3">
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#0052C2] underline underline-offset-2 hover:text-[#012169]"
                  >
                    Open Customer Dashboard <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              <div className="w-full sm:w-[44%] flex justify-center z-10">
                <MobileBankingPhoneMockup />
              </div>
            </div>

            {/* Right Dark Slate/Navy Card Replacement Banner */}
            <div className="relative overflow-hidden rounded-[6px] bg-[linear-gradient(135deg,#1E293B_0%,#0F172A_55%,#012169_100%)] p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-5">
              <div className="w-full sm:w-[58%] rounded-[4px] bg-white p-5 shadow-md space-y-2.5 z-10">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#E31837]">
                  24/7 Fraud &amp; Replacement Desk
                </div>
                <h2 className="text-lg font-bold text-[#012169] leading-snug">
                  Lost, Stolen, or Damaged Card? Replace It Fast.
                </h2>
                <p className="text-xs text-[#4A5568] leading-relaxed">
                  Report a compromised card anytime. VERICORE operations blocks your previous card immediately and coordinates safe issuer replacement.
                </p>
                <div className="pt-1 flex flex-wrap items-center gap-3">
                  <Button variant="primary" size="sm" asChild>
                    <Link href="#apply-card">Request Replacement</Link>
                  </Button>
                  <Link
                    href="/security"
                    className="text-xs font-bold text-[#0052C2] underline underline-offset-2 hover:text-[#012169]"
                  >
                    Security rules
                  </Link>
                </div>
              </div>

              <div className="w-full sm:w-[38%] flex flex-col items-center justify-center text-white text-center space-y-2 z-10">
                <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-white/25 bg-white/10">
                  <ShieldCheck className="h-8 w-8 text-white" />
                </div>
                <div className="text-xs font-bold tracking-wider uppercase text-[#DCE7F9]">
                  Protected Issuance
                </div>
                <p className="text-[11px] text-[#B8C4D6] leading-snug max-w-[180px]">
                  Zero CVV or PIN exposure. Verified issuer credentials only.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. LIGHT-GRAY 4-COLUMN ARCHITECTURAL ICON STRIP (Exact Reference Layout) */}
      <section className="bg-[#F4F5F7] border-b border-[#D9E1EC] py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-[#D9E1EC]">
            {FEATURE_STRIP.map((col, index) => (
              <div
                key={col.title}
                className={`flex flex-col justify-between space-y-3.5 ${
                  index === 0 ? "lg:pr-7" : index === 3 ? "lg:pl-7" : "lg:px-7"
                }`}
              >
                <div className="space-y-3.5">
                  <div className="h-11 flex items-center">
                    <FeatureOutlineIcon kind={col.icon} />
                  </div>
                  <h3 className={`text-[19px] font-normal leading-snug ${col.headingColor}`}>
                    {col.title}
                  </h3>
                  <p className="text-[13px] text-[#4A5568] leading-relaxed">{col.body}</p>
                </div>

                <div className="pt-1">
                  <Link
                    href={col.href}
                    className="text-[13px] font-normal text-[#0052C2] hover:text-[#012169] hover:underline underline-offset-2"
                  >
                    {col.linkLabel}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. CENTERED EDITORIAL SECTION: "Your financial goals matter" */}
      <section id="banking-services" className="bg-white py-14 border-b border-[#D9E1EC]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto space-y-2.5 mb-10">
            <h2 className="text-3xl sm:text-[2.25rem] font-normal tracking-tight text-[#1A202C]">
              Your financial goals matter
            </h2>
            <p className="text-sm sm:text-base text-[#4A5568] leading-relaxed">
              From instant virtual cards to physical debit delivery and rapid lost-card protection, VERICORE FINANCIAL gives you clear control at every step.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {GOAL_PILLARS.map((pillar) => (
              <div
                key={pillar.title}
                className="flex flex-col justify-between rounded-[8px] border border-[#D9E1EC] bg-white shadow-[0_1px_2px_rgba(11,16,32,0.05)] overflow-hidden"
              >
                <div>
                  <div className={`h-1.5 w-full ${pillar.accent}`} />
                  <div className="p-6 space-y-3">
                    <h3 className="text-lg font-bold text-[#012169]">{pillar.title}</h3>
                    <p className="text-sm text-[#4A5568] leading-relaxed">{pillar.description}</p>
                    <ul className="space-y-2 pt-2">
                      {pillar.points.map((pt) => (
                        <li
                          key={pt}
                          className="flex items-center gap-2 text-xs font-bold text-[#1A202C]"
                        >
                          <CheckCircle2 className="h-4 w-4 text-[#0F766E] shrink-0" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="border-t border-[#EEF2F7] bg-[#F7F9FC] px-6 py-3.5">
                  <Link
                    href={pillar.href}
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0052C2] underline underline-offset-4 hover:text-[#012169]"
                  >
                    {pillar.cta}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. VISIBLE FRAUD & SECURITY NOTICE BANNER */}
      <section className="bg-white py-6 border-b border-[#D9E1EC]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SecurityWarningBanner />
        </div>
      </section>

      {/* 6. HOW DIGITAL CARD ISSUANCE WORKS (4-STEP WORKFLOW) */}
      <section className="bg-[#F7F9FC] py-14 border-b border-[#D9E1EC]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-9">
            <div className="max-w-2xl">
              <div className="text-xs font-bold uppercase tracking-wider text-[#E31837]">
                Transparent Card Lifecycle
              </div>
              <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-[#012169]">
                How Digital Card Issuance Works
              </h2>
              <p className="mt-1.5 text-sm text-[#4A5568]">
                Every card request goes through clear customer verification, operations review, and authorized issuer provisioning.
              </p>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link href="/dashboard">Track Your Applications</Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PROCESS_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-[8px] border border-[#D9E1EC] bg-white p-5 space-y-2.5"
              >
                <div className="inline-flex h-8 w-8 items-center justify-center rounded-[4px] bg-[#012169] text-xs font-bold text-white">
                  {item.step}
                </div>
                <h3 className="text-base font-bold text-[#012169]">{item.title}</h3>
                <p className="text-xs text-[#4A5568] leading-relaxed">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. COMPARE VERICORE CARD OPTIONS TABLE */}
      <section id="card-services" className="bg-white py-14 border-b border-[#D9E1EC]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-8">
            <div className="text-xs font-bold uppercase tracking-wider text-[#E31837]">
              Card Comparison
            </div>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-[#012169]">
              Compare VERICORE Card Services
            </h2>
            <p className="mt-1.5 text-sm text-[#4A5568]">
              Select the digital, physical, or replacement card experience built for your banking needs.
            </p>
          </div>

          <div className="overflow-x-auto rounded-[8px] border border-[#D9E1EC] bg-white">
            <table className="w-full min-w-[680px] text-left border-collapse">
              <thead>
                <tr className="bg-[#012169] text-white text-xs uppercase tracking-wider">
                  <th className="px-5 py-3.5 font-bold">Card Capability</th>
                  <th className="px-5 py-3.5 font-bold">Virtual Debit Card</th>
                  <th className="px-5 py-3.5 font-bold">Physical Debit Card</th>
                  <th className="px-5 py-3.5 font-bold">Card Replacement</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D9E1EC] text-sm">
                {CARD_COMPARE_ROWS.map((row) => (
                  <tr key={row.feature} className="hover:bg-[#F7F9FC]">
                    <td className="px-5 py-3.5 font-bold text-[#012169]">{row.feature}</td>
                    <td className="px-5 py-3.5 text-[#4A5568]">{row.virtual}</td>
                    <td className="px-5 py-3.5 text-[#4A5568]">{row.physical}</td>
                    <td className="px-5 py-3.5 text-[#4A5568]">{row.replacement}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-[8px] border border-[#D9E1EC] bg-[#F7F9FC] p-5">
            <div className="flex items-start gap-3">
              <Lock className="h-5 w-5 text-[#E31837] shrink-0 mt-0.5" />
              <div className="text-xs text-[#4A5568] leading-relaxed">
                <span className="font-bold text-[#012169]">Authorized Issuer Architecture:</span>{" "}
                Cards are provisioned strictly with safe masked metadata, issuer references, and customer security controls. Never raw PINs or CVVs.
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="primary" size="sm" asChild>
                <Link href="#apply-card">Start Card Application</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* 8. ONLINE CARD APPLICATION FORM (Section 4) */}
      <section id="apply-card" className="py-14 bg-[#F7F9FC] border-b border-[#D9E1EC]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-6">
            <div className="text-xs font-bold uppercase tracking-wider text-[#E31837]">
              Online Card Application
            </div>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-[#012169]">
              Apply for Your Digital or Physical Card
            </h2>
            <p className="mt-1.5 text-sm text-[#4A5568]">
              Apply for a new Virtual Debit Card, Physical Debit Card, or submit a safe existing-card replacement request below.
            </p>
          </div>

          <CardApplicationForm />
        </div>
      </section>

      {/* 9. BANKING & SECURITY EDUCATION GUIDES */}
      <section className="bg-white py-14 border-b border-[#D9E1EC]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#E31837]">
                Financial Education &amp; Fraud Prevention
              </div>
              <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-[#012169]">
                Guidance for Smarter, Safer Card Banking
              </h2>
            </div>
            <Link
              href="/security"
              className="text-sm font-bold text-[#0052C2] underline underline-offset-4 hover:text-[#012169]"
            >
              View Security Center
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {INSIGHTS_ARTICLES.map((article, idx) => (
              <div
                key={article.title}
                className="flex flex-col justify-between rounded-[8px] border border-[#D9E1EC] bg-[#F7F9FC] p-6 space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#E31837]">
                      {article.category}
                    </span>
                    {idx === 0 ? (
                      <ShieldCheck className="h-4 w-4 text-[#012169]" />
                    ) : idx === 1 ? (
                      <Smartphone className="h-4 w-4 text-[#012169]" />
                    ) : (
                      <RefreshCw className="h-4 w-4 text-[#012169]" />
                    )}
                  </div>
                  <h3 className="text-base font-bold text-[#012169] leading-snug">
                    {article.title}
                  </h3>
                  <p className="text-xs text-[#4A5568] leading-relaxed">{article.summary}</p>
                </div>

                <Link
                  href={article.href}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#0052C2] underline underline-offset-4 hover:text-[#012169]"
                >
                  {article.linkText}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. HELP CENTER FAQ */}
      <section id="help-center" className="py-14 bg-[#F7F9FC] border-b border-[#D9E1EC]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <div className="text-xs font-bold uppercase tracking-wider text-[#E31837]">
              Help Center
            </div>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-[#012169]">
              Frequently Asked Questions
            </h2>
          </div>
          <FaqSection />
        </div>
      </section>

      {/* 11. CONTACT BANKING SUPPORT */}
      <section className="py-14 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ContactSupportSection />
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
