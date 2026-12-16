import { ContactSupportSection } from "@/components/faq-and-contact";
import { SecurityWarningBanner } from "@/components/security-warning-banner";

export default function CustomerSupportPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#012169]">Help &amp; Support</h2>
        <p className="text-sm text-[#4A5568]">
          Reach VERICORE FINANCIAL Customer Support for card delivery, account access, or fraud reporting.
        </p>
      </div>

      <SecurityWarningBanner compact />

      <div className="rounded-[8px] border border-[#D9E1EC] bg-white p-6">
        <ContactSupportSection />
      </div>
    </div>
  );
}
