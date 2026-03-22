"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { markReportReviewedAction } from "@/lib/server-actions";

export default function MarkReviewedButton({ reportId }: { reportId: number }) {
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const handle = async () => {
    setLoading(true);
    const result = await markReportReviewedAction(reportId);
    if (result.success) setDone(true);
    setLoading(false);
  };

  if (done) return <span className="text-green-600 dark:text-green-400 text-xs font-medium">تمت المراجعة</span>;

  return (
    <button
      onClick={handle}
      disabled={loading}
      className="flex items-center gap-1.5 px-3 py-2 border border-border rounded-lg text-sm hover:bg-green-50 dark:hover:bg-green-900/30 hover:border-green-500 dark:hover:border-green-600 hover:text-green-700 dark:hover:text-green-400 disabled:opacity-50 transition-colors"
    >
      <Check className="w-3.5 h-3.5" />
      {loading ? "..." : "تمت المراجعة"}
    </button>
  );
}
