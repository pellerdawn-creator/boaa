import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AdminShell } from "@/components/admin-shell";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const current = await getCurrentUser();
  if (!current || current.user.role !== "ADMIN") {
    redirect("/admin/login");
  }
  if (current.user.mfaEnabled && !current.session.mfaVerified) {
    redirect("/admin/login");
  }

  return (
    <Suspense fallback={<div className="p-8 text-sm text-[#4A5568]">Loading admin portal...</div>}>
      <AdminShell adminEmail={current.user.email}>{children}</AdminShell>
    </Suspense>
  );
}
