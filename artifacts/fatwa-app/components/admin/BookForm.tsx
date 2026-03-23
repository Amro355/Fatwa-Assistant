"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createBookAction, updateBookAction } from "@/lib/server-actions";
import { Book } from "@workspace/db";
import { Loader2, CheckCircle, AlertCircle } from "lucide-react";

interface Props {
  mode: "create" | "edit";
  book?: Book;
}

export default function BookForm({ mode, book }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<{ success: boolean; error?: string } | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setResult(null);
    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      const res = mode === "create"
        ? await createBookAction(formData)
        : await updateBookAction(book!.id, formData);

      setResult(res);
      if (res.success) {
        setTimeout(() => router.push("/admin/books"), 800);
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 bg-card border border-border rounded-2xl p-6">
      <div>
        <label className="block text-sm font-medium mb-1.5">
          عنوان الكتاب <span className="text-destructive">*</span>
        </label>
        <input
          name="title"
          defaultValue={book?.title ?? ""}
          required
          placeholder="أدخل عنوان الكتاب..."
          className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1.5">المؤلف</label>
        <input
          name="author"
          defaultValue={book?.author ?? ""}
          placeholder="اسم الشيخ أو المؤلف..."
          className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1.5">وصف الكتاب</label>
        <textarea
          name="description"
          defaultValue={book?.description ?? ""}
          rows={5}
          placeholder="نبذة مختصرة عن الكتاب..."
          className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition resize-y text-sm"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1.5">رابط الغلاف (URL)</label>
        <input
          name="coverUrl"
          defaultValue={book?.coverUrl ?? ""}
          placeholder="https://..."
          type="url"
          className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition font-mono text-sm"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1.5">رابط التحميل أو الشراء</label>
        <input
          name="externalUrl"
          defaultValue={book?.externalUrl ?? ""}
          placeholder="https://..."
          type="url"
          className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition font-mono text-sm"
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
          {result.success
            ? mode === "create" ? "تم إضافة الكتاب بنجاح" : "تم حفظ التعديلات بنجاح"
            : result.error}
        </div>
      )}

      <div className="flex gap-3 justify-end">
        <button
          type="button"
          onClick={() => router.push("/admin/books")}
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
          {mode === "create" ? "إضافة الكتاب" : "حفظ التعديلات"}
        </button>
      </div>
    </form>
  );
}
