"use client";

import { useState } from "react";
import { Check } from "lucide-react";

export default function MarkReviewedButton({ reportId }: { reportId: number }) {
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const handle = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/reports/reviewed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: reportId }),
      });
      if (res.ok) setDone(true);
    } catch {}
    setLoading(false);
  };

  if (done) return <span className="text-green-600 text-xs">تمت المراجعة</span>;

  return (
    <button
      onClick={handle}
      disabled={loading}
      className="flex items-center gap-1.5 px-3 py-2 border border-border rounded-lg text-sm hover:bg-green-50 hover:border-green-500 hover:text-green-700 disabled:opacity-50 transition-colors"
    >
      <Check className="w-3.5 h-3.5" />
      تمت المراجعة
    </button>
  );
}
