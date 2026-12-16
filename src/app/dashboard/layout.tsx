import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DashboardShell } from "@/components/dashboard-shell";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const current = await getCurrentUser();
  if (!current) {
    redirect("/login");
  }
  if (current.user.role === "ADMIN") {
    redirect("/admin");
  }

  const unreadNotifications = current.user.customer
    ? await prisma.notification.count({
        where: { customerId: current.user.customer.id, readAt: null },
      })
    : 0;

  return (
    <DashboardShell
      user={{
        id: current.user.id,
        email: current.user.email,
        emailVerified: current.user.emailVerified,
        fullName: current.user.customer?.fullName ?? current.user.email,
        accountNumber: current.user.customer?.accountNumber ?? "VC-PENDING",
        unreadNotifications,
      }}
    >
      {children}
    </DashboardShell>
  );
}
