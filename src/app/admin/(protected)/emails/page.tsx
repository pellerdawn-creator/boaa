"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, Mail, Send, AlertCircle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import { EmailTemplateKey, renderEmailTemplate } from "@/lib/email";
import { formatDateTime } from "@/lib/utils";

interface AppOption {
  id: string;
  referenceNumber: string;
  cardType: string;
  status: string;
  customer: {
    fullName: string;
    user: { email: string };
  };
}

interface EmailLogItem {
  id: string;
  recipient: string;
  templateKey: string | null;
  subject: string;
  deliveryStatus: string;
  sentAt: string;
  application?: {
    referenceNumber: string;
    customer: { fullName: string };
  } | null;
}

const TEMPLATE_LABELS: Record<EmailTemplateKey, string> = {
  application_received: "Application Received",
  application_approved: "Application Approved",
  card_issued: "Card Is Ready (Issued)",
  additional_info_requested: "Additional Information Requested",
  application_rejected: "Application Rejected",
  replacement_approved: "Replacement Card Approved",
  registration_confirmation: "Account Confirmation",
};

export default function AdminEmailCenterPage() {
  const searchParams = useSearchParams();
  const initialAppId = searchParams.get("applicationId") || "";

  const [applications, setApplications] = useState<AppOption[]>([]);
  const [logs, setLogs] = useState<EmailLogItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedAppId, setSelectedAppId] = useState(initialAppId);
  const [templateKey, setTemplateKey] = useState<EmailTemplateKey>("application_approved");
  const [recipient, setRecipient] = useState("");
  const [subject, setSubject] = useState("");
  const [customMessage, setCustomMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  async function refreshLogs() {
    const res = await fetch("/api/admin/emails");
    if (res.ok) {
      const data = await res.json();
      setApplications(data.applications || []);
      setLogs(data.logs || []);
    }
  }

  useEffect(() => {
    let mounted = true;
    fetch("/api/admin/emails")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!mounted || !data) return;
        const apps: AppOption[] = data.applications || [];
        setApplications(apps);
        setLogs(data.logs || []);
        const targetId = selectedAppId || apps[0]?.id || "";
        if (targetId) {
          setSelectedAppId(targetId);
          const app = apps.find((a) => a.id === targetId);
          if (app) {
            setRecipient(app.customer.user.email);
            const tpl = renderEmailTemplate("application_approved", {
              customerName: app.customer.fullName,
              referenceNumber: app.referenceNumber,
            });
            setSubject(tpl.subject);
          }
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedApp = useMemo(
    () => applications.find((a) => a.id === selectedAppId) ?? null,
    [applications, selectedAppId]
  );

  const preview = useMemo(() => {
    if (!selectedApp) return null;
    return renderEmailTemplate(templateKey, {
      customerName: selectedApp.customer.fullName,
      referenceNumber: selectedApp.referenceNumber,
      cardType: selectedApp.cardType.replaceAll("_", " "),
      status: selectedApp.status.replaceAll("_", " "),
      customMessage: customMessage.trim() || undefined,
    });
  }, [selectedApp, templateKey, customMessage]);

  function handleApplicationSelect(newAppId: string) {
    setSelectedAppId(newAppId);
    const app = applications.find((a) => a.id === newAppId);
    if (app) {
      setRecipient(app.customer.user.email);
      const tpl = renderEmailTemplate(templateKey, {
        customerName: app.customer.fullName,
        referenceNumber: app.referenceNumber,
        customMessage: customMessage.trim() || undefined,
      });
      setSubject(tpl.subject);
    }
  }

  function handleTemplateSelect(newKey: EmailTemplateKey) {
    setTemplateKey(newKey);
    if (selectedApp) {
      const tpl = renderEmailTemplate(newKey, {
        customerName: selectedApp.customer.fullName,
        referenceNumber: selectedApp.referenceNumber,
        customMessage: customMessage.trim() || undefined,
      });
      setSubject(tpl.subject);
    }
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedAppId) return;
    setSending(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/emails", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          applicationId: selectedAppId,
          templateKey,
          recipient,
          subject,
          customMessage,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "err", text: data.error || "Failed to send email." });
        return;
      }
      setFeedback({
        type: "ok",
        text: `Notification logged with status: ${data.log.deliveryStatus}.`,
      });
      await refreshLogs();
    } catch {
      setFeedback({ type: "err", text: "Network error dispatching notification." });
    } finally {
      setSending(false);
    }
  }

  if (loading) {
    return (
      <div className="p-12 flex justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#0052C2]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#012169]">
          Customer Email Center (Resend)
        </h2>
        <p className="text-sm text-[#4A5568]">
          Send branded banking notifications. Full card credentials, CVVs, and PINs are never included in emails.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-6 shadow-none">
          <CardHeader className="border-b border-[#D9E1EC]">
            <CardTitle className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-[#E31837]" />
              Compose Notification
            </CardTitle>
            <CardDescription>
              Select an application and template, customize remarks, and dispatch.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            {feedback && (
              <div
                className={`mb-4 flex items-center gap-2 rounded-[4px] border p-3 text-sm ${
                  feedback.type === "ok"
                    ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                    : "border-[#D92D20]/30 bg-[#FDECEC] text-[#D92D20]"
                }`}
              >
                {feedback.type === "ok" ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0" />
                )}
                <span>{feedback.text}</span>
              </div>
            )}

            <form onSubmit={handleSend} className="space-y-4">
              <div className="space-y-1.5">
                <Label>Select Application</Label>
                <select
                  value={selectedAppId}
                  onChange={(e) => handleApplicationSelect(e.target.value)}
                  className="flex h-10 w-full rounded-[4px] border border-[#B8C4D6] bg-white px-3 text-sm"
                >
                  {applications.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.referenceNumber} — {a.customer.fullName} ({a.status})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label>Select Email Template</Label>
                <select
                  value={templateKey}
                  onChange={(e) => handleTemplateSelect(e.target.value as EmailTemplateKey)}
                  className="flex h-10 w-full rounded-[4px] border border-[#B8C4D6] bg-white px-3 text-sm"
                >
                  {Object.entries(TEMPLATE_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label>Recipient Email</Label>
                <Input
                  type="email"
                  required
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label>Subject</Label>
                <Input
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label>Optional Banking Operations Note</Label>
                <Textarea
                  placeholder="Optional safe note for customer..."
                  value={customMessage}
                  onChange={(e) => setCustomMessage(e.target.value)}
                />
              </div>

              <Button type="submit" variant="primary" className="w-full" disabled={sending}>
                {sending && <Loader2 className="h-4 w-4 animate-spin" />}
                <Send className="h-4 w-4" />
                Send Email Notification
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-6 shadow-none">
          <CardHeader className="border-b border-[#D9E1EC]">
            <CardTitle>Live Email Preview</CardTitle>
            <CardDescription>Branded VERICORE FINANCIAL template preview</CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            {preview ? (
              <div className="rounded-[8px] border border-[#D9E1EC] overflow-hidden bg-[#F7F9FC]">
                <div className="h-1.5 bg-[#E31837]" />
                <div className="bg-[#012169] px-5 py-4 text-white">
                  <div className="text-[11px] text-[#D9E1EC]">Subject: {subject}</div>
                  <div className="text-base font-bold mt-1">VERICORE FINANCIAL</div>
                </div>
                <div className="bg-white p-5 text-sm leading-relaxed text-[#1A202C] whitespace-pre-wrap">
                  {preview.text}
                </div>
              </div>
            ) : (
              <p className="text-sm text-[#4A5568]">Select an application to preview.</p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-none">
        <CardHeader className="border-b border-[#D9E1EC]">
          <CardTitle>Email Delivery History ({logs.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F7F9FC] text-xs font-bold uppercase tracking-wider text-[#4A5568] border-b border-[#D9E1EC]">
                <tr>
                  <th className="px-4 py-3">Sent At</th>
                  <th className="px-4 py-3">Application</th>
                  <th className="px-4 py-3">Recipient</th>
                  <th className="px-4 py-3">Subject</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D9E1EC]">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-[#F7F9FC]">
                    <td className="px-4 py-3 text-xs text-[#4A5568] whitespace-nowrap">
                      {formatDateTime(log.sentAt)}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-[#012169]">
                      {log.application?.referenceNumber ?? "Account"}
                    </td>
                    <td className="px-4 py-3 text-xs">{log.recipient}</td>
                    <td className="px-4 py-3 text-xs font-bold text-[#012169]">
                      {log.subject}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={log.deliveryStatus} />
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
