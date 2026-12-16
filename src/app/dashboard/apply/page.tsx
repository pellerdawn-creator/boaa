import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { CardApplicationForm } from "@/components/card-application-form";

export default async function DashboardApplyCardPage() {
  const current = await getCurrentUser();
  if (!current) redirect("/login");
  const c = current.user.customer;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#012169]">Apply for a Card</h2>
        <p className="text-sm text-[#4A5568]">
          Request a new Virtual Debit Card, Physical Debit Card, or Replacement Card.
        </p>
      </div>

      <CardApplicationForm
        defaultValues={{
          fullName: c?.fullName ?? "",
          email: current.user.email,
          phone: c?.phone ?? "",
          country: c?.country ?? "United States",
          dateOfBirth: c?.dateOfBirth ?? "",
          address: c?.address ?? "",
        }}
      />
    </div>
  );
}
