"use client";

import { useState } from "react";
import { Wrench, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { fixSlugsAction } from "@/lib/server-actions";

export default function FixSlugsButton() {
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleFix() {
    setState("loading");
    const result = await fixSlugsAction();
    setMessage(result.message);
    setState(result.success ? "done" : "error");
  }

  return (
    <div className="mb-6 p-4 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-xl">
      <div className="flex items-start gap-3">
        <Wrench className="w-5 h-5 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
        <div className="flex-1">
          <p className="font-semibold text-amber-900 dark:text-amber-300">إصلاح مسارات الفتاوى</p>
          <p className="text-sm text-amber-700 dark:text-amber-400 mt-0.5">
            تحويل السلاغات إلى تنسيق موحد (fatwa-1، cat-1) لضمان ظهور الفتاوى للمستخدمين
          </p>
          {message && (
            <div className={`mt-3 flex items-center gap-2 text-sm ${state === "done" ? "text-green-700 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}>
              {state === "done" ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
              <span>{message}</span>
            </div>
          )}
        </div>
        <button
          onClick={handleFix}
          disabled={state === "loading" || state === "done"}
          className="flex items-center gap-2 px-4 py-2 bg-amber-700 hover:bg-amber-800 disabled:opacity-60 text-white text-sm font-medium rounded-lg transition-colors shrink-0"
        >
          {state === "loading" && <Loader2 className="w-4 h-4 animate-spin" />}
          {state === "done" ? "تم الإصلاح" : state === "loading" ? "جارٍ الإصلاح..." : "إصلاح الآن"}
        </button>
      </div>
    </div>
  );
}
