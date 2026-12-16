import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { AuthError, requireAdminUser, verifyRequestOrigin } from "@/lib/auth";
import { adminEmailSendSchema } from "@/lib/validators";
import { renderEmailTemplate, sendAndLogEmail } from "@/lib/email";
import { logAudit } from "@/lib/audit";
import { getClientIp } from "@/lib/utils";

export async function GET() {
  try {
    await requireAdminUser();

    const [logs, applications] = await Promise.all([
      prisma.emailLog.findMany({
        orderBy: { sentAt: "desc" },
        take: 100,
        include: {
          application: {
            select: {
              referenceNumber: true,
              customer: { select: { fullName: true } },
            },
          },
        },
      }),
      prisma.cardApplication.findMany({
        orderBy: { submittedAt: "desc" },
        include: {
          customer: {
            include: { user: { select: { email: true } } },
          },
        },
      }),
    ]);

    return NextResponse.json({ logs, applications });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to fetch email logs" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!verifyRequestOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  try {
    const { user: admin } = await requireAdminUser();
    const body = await request.json();
    const parsed = adminEmailSendSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid email request" },
        { status: 400 }
      );
    }

    const app = await prisma.cardApplication.findUnique({
      where: { id: parsed.data.applicationId },
      include: { customer: { include: { user: true } } },
    });

    if (!app) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }

    const rendered = renderEmailTemplate(parsed.data.templateKey, {
      customerName: app.customer.fullName,
      referenceNumber: app.referenceNumber,
      cardType: app.cardType.replaceAll("_", " "),
      status: app.status.replaceAll("_", " "),
      customMessage: parsed.data.customMessage,
    });

    const log = await sendAndLogEmail({
      applicationId: app.id,
      recipient: parsed.data.recipient,
      templateKey: parsed.data.templateKey,
      subject: parsed.data.subject || rendered.subject,
      text: rendered.text,
      html: rendered.html,
      sentByAdminId: admin.id,
    });

    await logAudit({
      adminId: admin.id,
      action: "ADMIN_EMAIL_DISPATCHED",
      entityType: "EmailLog",
      entityId: log.id,
      metadata: {
        applicationId: app.id,
        referenceNumber: app.referenceNumber,
        recipient: parsed.data.recipient,
        templateKey: parsed.data.templateKey,
      },
      ipAddress: getClientIp(request.headers),
    });

    return NextResponse.json({ log }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to send email" }, { status: 500 });
  }
}
