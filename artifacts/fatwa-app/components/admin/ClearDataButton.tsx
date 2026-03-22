"use client";

import { useState } from "react";
import { Trash2, AlertTriangle, Loader2 } from "lucide-react";

export default function ClearDataButton() {
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);

  const handleClear = async () => {
    setLoading(true);
    setResult(null);
    try {
      const { clearAllDataAction } = await import("@/lib/server-actions");
      const res = await clearAllDataAction(confirm);
      setResult(res);
      if (res.success) {
        setOpen(false);
        setConfirm("");
      }
    } catch {
      setResult({ success: false, message: "حدث خطأ غير متوقع" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-card border border-destructive/40 rounded-xl p-6">
      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 bg-destructive/10 rounded-full flex items-center justify-center">
          <Trash2 className="w-5 h-5 text-destructive" />
        </div>
        <div>
          <h2 className="font-bold text-foreground">مسح جميع البيانات</h2>
          <p className="text-sm text-muted-foreground">حذف كل الفتاوى والتصنيفات والأبحاث نهائياً</p>
        </div>
      </div>

      {result && (
        <div className={`mb-4 p-3 rounded-lg text-sm ${result.success ? "bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-800" : "bg-destructive/10 text-destructive border border-destructive/20"}`}>
          {result.message}
        </div>
      )}

      {!open ? (
        <button
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 bg-destructive/10 hover:bg-destructive/20 text-destructive px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          <Trash2 className="w-4 h-4" />
          مسح كل البيانات
        </button>
      ) : (
        <div className="space-y-4">
          <div className="flex items-start gap-2 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-lg p-3">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <p className="text-sm text-amber-800 dark:text-amber-300">
              هذا الإجراء <strong>لا يمكن التراجع عنه</strong>. سيتم حذف جميع الفتاوى والتصنيفات والأبحاث من قاعدة البيانات.
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">
              للتأكيد، اكتب: <code className="bg-muted px-1.5 py-0.5 rounded text-destructive font-mono text-xs">امسح كل البيانات</code>
            </label>
            <input
              type="text"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="امسح كل البيانات"
              dir="rtl"
              className="w-full border border-border rounded-lg px-3 py-2 bg-background text-foreground focus:outline-none focus:border-destructive focus:ring-2 focus:ring-destructive/20 text-sm font-mono"
            />
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleClear}
              disabled={confirm !== "امسح كل البيانات" || loading}
              className="flex items-center gap-2 bg-destructive hover:bg-destructive/90 disabled:opacity-40 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
              {loading ? "جارٍ المسح..." : "نعم، امسح كل البيانات"}
            </button>
            <button
              onClick={() => { setOpen(false); setConfirm(""); }}
              className="px-4 py-2 rounded-lg text-sm font-medium border border-border hover:bg-muted transition-colors"
            >
              إلغاء
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
