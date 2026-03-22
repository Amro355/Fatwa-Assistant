"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createResearchAction, updateResearchAction } from "@/lib/server-actions";
import { ResearchDocument } from "@workspace/db";
import { Loader2, CheckCircle, AlertCircle } from "lucide-react";

interface Props {
  mode: "create" | "edit";
  document?: ResearchDocument;
}

export default function ResearchForm({ mode, document }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<{ success: boolean; error?: string } | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setResult(null);
    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      let res: { success: boolean; error?: string; id?: number };

      if (mode === "create") {
        res = await createResearchAction(formData);
      } else {
        res = await updateResearchAction(document!.id, formData);
      }

      setResult(res);
      if (res.success) {
        setTimeout(() => router.push("/admin/research"), 800);
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 bg-card border border-border rounded-2xl p-6">
      <div>
        <label className="block text-sm font-medium mb-1.5">عنوان البحث <span className="text-destructive">*</span></label>
        <input
          name="title"
          defaultValue={document?.title ?? ""}
          required
          placeholder="أدخل عنوان البحث..."
          className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1.5">
          محتوى البحث <span className="text-destructive">*</span>
        </label>
        <textarea
          name="content"
          defaultValue={document?.content ?? ""}
          required
          rows={16}
          placeholder="اكتب نص البحث هنا..."
          className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition resize-y text-sm leading-relaxed"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1.5">المصادر</label>
        <textarea
          name="sources"
          defaultValue={document?.sources ?? ""}
          rows={4}
          placeholder="1 - الكتاب الأول&#10;2 - الكتاب الثاني"
          className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition resize-y text-sm font-mono"
        />
      </div>

      {result && (
        <div
          className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm ${
            result.success
              ? "bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400"
              : "bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400"
          }`}
        >
          {result.success ? <CheckCircle className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
          {result.success ? (mode === "create" ? "تم إنشاء البحث بنجاح" : "تم حفظ التعديلات بنجاح") : result.error}
        </div>
      )}

      <div className="flex gap-3 justify-end">
        <button
          type="button"
          onClick={() => router.push("/admin/research")}
          className="px-5 py-2.5 rounded-xl border border-border text-sm hover:bg-muted transition-colors"
        >
          إلغاء
        </button>
        <button
          type="submit"
          disabled={isPending}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-medium hover:bg-primary/90 disabled:opacity-60 transition-colors"
        >
          {isPending && <Loader2 className="w-4 h-4 animate-spin" />}
          {mode === "create" ? "إنشاء البحث" : "حفظ التعديلات"}
        </button>
      </div>
    </form>
  );
}
