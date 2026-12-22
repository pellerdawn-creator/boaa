import Link from "next/link";
import { BrandLogo } from "./brand-logo";

export function PublicFooter() {
  return (
    <footer className="bg-[#012169] text-white border-t-4 border-[#E31837]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="space-y-3">
            <BrandLogo variant="light" subtitle="Digital Banking & Cards" />
            <p className="text-xs text-[#D9E1EC] leading-relaxed">
              Banking Made Simple. Secure. Digital. Modern digital accounts, virtual and physical debit cards, and protected card issuance.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
              Banking &amp; Cards
            </h4>
            <ul className="space-y-2 text-xs text-[#D9E1EC]">
              <li>
                <Link href="/#banking-services" className="underline underline-offset-2 hover:text-white">
                  Personal Banking
                </Link>
              </li>
              <li>
                <Link href="/#card-services" className="underline underline-offset-2 hover:text-white">
                  Virtual &amp; Physical Cards
                </Link>
              </li>
              <li>
                <Link href="/#apply-card" className="underline underline-offset-2 hover:text-white">
                  Apply for a Card
                </Link>
              </li>
              <li>
                <Link href="/security" className="underline underline-offset-2 hover:text-white">
                  Security Center
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
              Customer Access
            </h4>
            <ul className="space-y-2 text-xs text-[#D9E1EC]">
              <li>
                <a href="https://forms.gle/xz2M6hBPviR5UQ6V7" className="underline underline-offset-2 hover:text-white">
                  Open Account
                </a>
              </li>
              <li>
                <a href="https://forms.gle/xz2M6hBPviR5UQ6V7" className="underline underline-offset-2 hover:text-white">
                  Sign In
                </a>
              </li>
              <li>
                <Link href="/dashboard" className="underline underline-offset-2 hover:text-white">
                  Customer Dashboard
                </Link>
              </li>
              <li>
                <Link href="/admin/login" className="underline underline-offset-2 hover:text-white">
                  Banking Operations Admin
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
              Security &amp; Demo Disclosure
            </h4>
            <p className="text-xs text-[#D9E1EC] leading-relaxed">
              BOA is a digital banking portfolio platform. Simulated cards are clearly labeled DEMO. We never collect raw card PINs, CVVs, or full PANs.
            </p>
          </div>
        </div>

        <div className="mt-10 border-t border-white/15 pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#B8C4D6]">
          <p>© {new Date().getFullYear()} BOA. All rights reserved.</p>
          <p>Digital Banking Platform • Protected Card Issuance &amp; Fraud Monitoring</p>
        </div>
      </div>
    </footer>
  );
}
