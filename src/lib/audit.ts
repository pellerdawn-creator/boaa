import { prisma } from "./prisma";
import { Prisma } from "@prisma/client";

export async function logAudit(params: {
  adminId?: string | null;
  action: string;
  entityType: string;
  entityId: string;
  metadata?: Record<string, unknown>;
  ipAddress?: string | null;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        adminId: params.adminId ?? null,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId,
        metadata: (params.metadata ?? undefined) as Prisma.InputJsonValue | undefined,
        ipAddress: params.ipAddress ?? null,
      },
    });
  } catch (err) {
    console.error("Failed to write AuditLog:", err);
  }
}

export async function createNotification(params: {
  customerId: string;
  type?: "INFO" | "SUCCESS" | "WARNING" | "ERROR";
  title: string;
  message: string;
}) {
  try {
    await prisma.notification.create({
      data: {
        customerId: params.customerId,
        type: params.type ?? "INFO",
        title: params.title,
        message: params.message,
      },
    });
  } catch (err) {
    console.error("Failed to create Notification:", err);
  }
}
