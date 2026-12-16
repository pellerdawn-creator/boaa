import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { AuthError, requireCustomerUser, verifyRequestOrigin } from "@/lib/auth";

export async function GET() {
  try {
    const { user } = await requireCustomerUser();
    if (!user.customer) {
      return NextResponse.json({ notifications: [] });
    }
    const notifications = await prisma.notification.findMany({
      where: { customerId: user.customer.id },
      orderBy: { createdAt: "desc" },
      take: 30,
    });
    return NextResponse.json({ notifications });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to load notifications" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  if (!verifyRequestOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  try {
    const { user } = await requireCustomerUser();
    if (!user.customer) {
      return NextResponse.json({ ok: true });
    }
    const body = await request.json();
    const id = typeof body?.id === "string" ? body.id : null;

    if (id) {
      await prisma.notification.updateMany({
        where: { id, customerId: user.customer.id },
        data: { readAt: new Date() },
      });
    } else {
      await prisma.notification.updateMany({
        where: { customerId: user.customer.id, readAt: null },
        data: { readAt: new Date() },
      });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to update notifications" }, { status: 500 });
  }
}
