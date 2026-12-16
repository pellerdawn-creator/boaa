import { ScrollText } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDateTime } from "@/lib/utils";

export default async function AdminActivityLogsPage() {
  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 120,
    include: {
      admin: { select: { email: true, role: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#012169]">Audit Logs</h2>
        <p className="text-sm text-[#4A5568]">
          Immutable ledger of banking operations approvals, card issuance events, and security actions.
        </p>
      </div>

      <Card className="shadow-none">
        <CardHeader className="border-b border-[#D9E1EC]">
          <CardTitle className="flex items-center gap-2">
            <ScrollText className="h-5 w-5 text-[#0052C2]" />
            Audit Trail ({logs.length} recent events)
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F7F9FC] text-xs font-bold uppercase tracking-wider text-[#4A5568] border-b border-[#D9E1EC]">
                <tr>
                  <th className="px-4 py-3">Timestamp</th>
                  <th className="px-4 py-3">Actor</th>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Entity</th>
                  <th className="px-4 py-3">IP</th>
                  <th className="px-4 py-3">Metadata</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D9E1EC]">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-[#F7F9FC]">
                    <td className="px-4 py-3 text-xs text-[#4A5568] whitespace-nowrap">
                      {formatDateTime(log.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-xs font-mono text-[#012169]">
                      {log.admin?.email ?? "System / Customer"}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded bg-[#012169]/10 px-2 py-0.5 font-mono text-[11px] font-bold text-[#012169]">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs font-mono text-[#4A5568]">
                      {log.entityType}:{log.entityId.slice(0, 12)}
                    </td>
                    <td className="px-4 py-3 text-xs font-mono text-[#4A5568]">
                      {log.ipAddress ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-xs font-mono text-[#4A5568] max-w-xs truncate">
                      {log.metadata ? JSON.stringify(log.metadata) : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
