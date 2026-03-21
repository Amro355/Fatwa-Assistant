"use client";

import { Flag } from "lucide-react";
import { useState } from "react";

interface Props {
  articleId: number;
}

const REASONS = [
  "معلومات غير صحيحة",
  "محتوى مسيء",
  "مصدر غير موثوق",
  "فتوى مكررة",
  "سبب آخر",
];

export default function ReportButton({ articleId }: Props) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState(REASONS[0]);
  const [customReason, setCustomReason] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    const finalReason = reason === "سبب آخر" ? customReason : reason;
    try {
      const res = await fetch("/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ articleId, reason: finalReason }),
      });
      if (res.ok) {
        setStatus("done");
        setTimeout(() => { setOpen(false); setStatus("idle"); }, 2000);
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-destructive transition-colors"
      >
        <Flag className="w-4 h-4" />
        الإبلاغ عن مشكلة
      </button>
    );
  }

  return (
    <div className="border border-border rounded-xl p-4 bg-card w-full max-w-md">
      <h3 className="font-semibold text-sm mb-3">الإبلاغ عن مشكلة في هذه الفتوى</h3>
      {status === "done" ? (
        <p className="text-green-600 text-sm">شكراً، تم استلام بلاغك.</p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="text-xs text-muted-foreground block mb-1">سبب البلاغ</label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {REASONS.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>
          {reason === "سبب آخر" && (
            <textarea
              value={customReason}
              onChange={(e) => setCustomReason(e.target.value)}
              placeholder="اشرح المشكلة..."
              className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary resize-none"
              rows={3}
              required
            />
          )}
          {status === "error" && <p className="text-destructive text-xs">حدث خطأ، حاول مرة أخرى.</p>}
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={status === "loading"}
              className="px-4 py-2 text-sm bg-destructive text-white rounded-lg hover:opacity-90 disabled:opacity-50"
            >
              {status === "loading" ? "جارٍ الإرسال..." : "إرسال البلاغ"}
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="px-4 py-2 text-sm border border-border rounded-lg hover:bg-muted"
            >
              إلغاء
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
