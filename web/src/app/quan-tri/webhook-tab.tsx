"use client";

import { useState } from "react";
import { adminConfigWebhook, ApiClientError } from "@/lib/api-client";
import { useToast } from "@/components/providers/toast-provider";

const EVENTS = ["document_published", "document_rejected", "new_comment", "import_batch_completed"];

export function WebhookTab() {
  const { toast } = useToast();
  const [webhookUrl, setWebhookUrl] = useState("");
  const [notifyEmail, setNotifyEmail] = useState("");
  const [events, setEvents] = useState<string[]>(EVENTS);
  const [submitting, setSubmitting] = useState(false);

  const toggleEvent = (ev: string) => {
    setEvents((prev) => (prev.includes(ev) ? prev.filter((x) => x !== ev) : [...prev, ev]));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (events.length === 0) {
      toast("Chọn ít nhất 1 loại sự kiện.", "info");
      return;
    }
    setSubmitting(true);
    try {
      await adminConfigWebhook(webhookUrl.trim(), notifyEmail.trim(), events);
      toast("Đã lưu cấu hình thông báo.", "success");
    } catch (err) {
      toast(err instanceof ApiClientError ? err.message : "Không lưu được cấu hình.", "info");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-xl space-y-4 rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
      <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">Cấu hình thông báo hệ thống</h3>
      <div>
        <label className="mb-1 block text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
          Webhook URL
        </label>
        <input
          value={webhookUrl}
          onChange={(e) => setWebhookUrl(e.target.value)}
          placeholder="https://..."
          className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
          Email nhận thông báo
        </label>
        <input
          type="email"
          value={notifyEmail}
          onChange={(e) => setNotifyEmail(e.target.value)}
          className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
        />
      </div>
      <div>
        <p className="mb-2 text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">Sự kiện nhận thông báo</p>
        <div className="space-y-1.5">
          {EVENTS.map((ev) => (
            <label key={ev} className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
              <input type="checkbox" checked={events.includes(ev)} onChange={() => toggleEvent(ev)} />
              {ev}
            </label>
          ))}
        </div>
      </div>
      <button
        type="submit"
        disabled={submitting}
        className="rounded-lg bg-cobalt-600 px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
      >
        {submitting ? "Đang lưu..." : "Lưu cấu hình"}
      </button>
    </form>
  );
}
