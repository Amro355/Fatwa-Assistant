"use client";

import { useState } from "react";
import { seedDatabaseAction } from "@/lib/server-actions";
import { Database, Loader2 } from "lucide-react";

export default function SeedButton() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);

  async function handleSeed() {
    setLoading(true);
    setResult(null);
    const res = await seedDatabaseAction();
    setResult(res);
    setLoading(false);
    if (res.success) {
      setTimeout(() => window.location.reload(), 2000);
    }
  }

  return (
    <div className="mb-6 bg-amber-50 border border-amber-200 rounded-xl p-5">
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center shrink-0">
          <Database className="w-5 h-5 text-amber-700" />
        </div>
        <div className="flex-1">
          <h3 className="font-bold text-amber-900">قاعدة البيانات فارغة</h3>
          <p className="text-amber-700 text-sm mt-1">
            لا توجد فتاوى في قاعدة البيانات. انقر لاستيراد البيانات المخزنة تلقائياً.
          </p>
          {result && (
            <div className={`mt-3 text-sm rounded-lg p-3 ${result.success ? "bg-green-50 text-green-800 border border-green-200" : "bg-red-50 text-red-800 border border-red-200"}`}>
              <pre className="whitespace-pre-wrap font-sans">{result.message}</pre>
            </div>
          )}
          <button
            onClick={handleSeed}
            disabled={loading}
            className="mt-3 flex items-center gap-2 bg-amber-700 hover:bg-amber-800 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors disabled:opacity-60"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Database className="w-4 h-4" />}
            {loading ? "جارٍ الاستيراد... (قد يستغرق دقيقة)" : "استيراد البيانات الآن"}
          </button>
        </div>
      </div>
    </div>
  );
}
