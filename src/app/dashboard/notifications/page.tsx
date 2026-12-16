"use client";

import { useEffect, useState } from "react";
import { Bell, CheckCheck, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatDateTime } from "@/lib/utils";

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: string;
  readAt: string | null;
  createdAt: string;
}

export default function NotificationsPage() {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    fetch("/api/notifications")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (mounted && data) {
          setItems(data.notifications || []);
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  async function markAllRead() {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    const now = new Date().toISOString();
    setItems((prev) => prev.map((n) => ({ ...n, readAt: n.readAt ?? now })));
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-[#012169]">Notifications</h2>
          <p className="text-sm text-[#4A5568]">
            Card issuance updates, freeze alerts, and banking operations messages.
          </p>
        </div>
        {items.some((n) => !n.readAt) && (
          <Button variant="outline" size="sm" onClick={markAllRead}>
            <CheckCheck className="h-4 w-4" />
            Mark All Read
          </Button>
        )}
      </div>

      <Card className="shadow-none">
        <CardHeader className="border-b border-[#D9E1EC]">
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-[#0052C2]" />
            Activity Inbox
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-10 flex justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-[#0052C2]" />
            </div>
          ) : items.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#4A5568]">
              No notifications yet.
            </div>
          ) : (
            <div className="divide-y divide-[#D9E1EC]">
              {items.map((n) => (
                <div
                  key={n.id}
                  className={`p-5 flex items-start justify-between gap-4 ${
                    n.readAt ? "bg-white" : "bg-[#F7F9FC]"
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      {!n.readAt && (
                        <span className="h-2 w-2 rounded-full bg-[#E31837]" />
                      )}
                      <h4 className="text-sm font-bold text-[#012169]">{n.title}</h4>
                    </div>
                    <p className="text-sm text-[#4A5568]">{n.message}</p>
                  </div>
                  <span className="text-xs text-[#4A5568] whitespace-nowrap">
                    {formatDateTime(n.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
