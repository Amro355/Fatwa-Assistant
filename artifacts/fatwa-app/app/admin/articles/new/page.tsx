import { redirect } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { isAdminAuthenticated } from "@/lib/auth";
import { getCategories } from "@/lib/queries";
import { createArticleAction } from "@/lib/server-actions";

export default async function NewArticlePage() {
  const isAdmin = await isAdminAuthenticated();
  if (!isAdmin) redirect("/admin/login");

  const categories = await getCategories();

  async function handleCreate(formData: FormData) {
    "use server";
    const result = await createArticleAction(formData);
    if (result.success) {
      redirect("/admin/articles");
    } else {
      redirect(`/admin/articles/new?error=${encodeURIComponent(result.error ?? "خطأ")}`);
    }
  }

  return (
    <div className="max-w-3xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin/articles" className="text-muted-foreground hover:text-primary">
          <ChevronLeft className="w-4 h-4 rotate-180" />
        </Link>
        <h1 className="text-2xl font-bold">إضافة فتوى جديدة</h1>
      </div>

      <form action={handleCreate} className="space-y-5">
        <div>
          <label className="block text-sm font-medium mb-2" htmlFor="question">السؤال *</label>
          <textarea
            id="question"
            name="question"
            rows={3}
            required
            className="w-full border border-border rounded-lg px-4 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary"
            placeholder="أدخل نص السؤال..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2" htmlFor="answer">الإجابة *</label>
          <textarea
            id="answer"
            name="answer"
            rows={10}
            required
            className="w-full border border-border rounded-lg px-4 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary"
            placeholder="أدخل نص الإجابة..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2" htmlFor="sources">المصادر</label>
          <textarea
            id="sources"
            name="sources"
            rows={2}
            className="w-full border border-border rounded-lg px-4 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary"
            placeholder="المصادر والمراجع (اختياري)"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2" htmlFor="categoryId">التصنيف</label>
          <select
            id="categoryId"
            name="categoryId"
            className="w-full border border-border rounded-lg px-4 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="">بدون تصنيف</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {"—".repeat(Math.max(0, cat.level - 1))} {cat.title}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-3">
          <label className="block text-sm font-medium" htmlFor="isPublished">منشور</label>
          <select
            id="isPublished"
            name="isPublished"
            className="border border-border rounded-lg px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="true">نعم</option>
            <option value="false">لا</option>
          </select>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            className="px-6 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:opacity-90 transition-opacity"
          >
            حفظ الفتوى
          </button>
          <Link
            href="/admin/articles"
            className="px-6 py-2 border border-border rounded-lg text-sm hover:bg-muted transition-colors"
          >
            إلغاء
          </Link>
        </div>
      </form>
    </div>
  );
}
