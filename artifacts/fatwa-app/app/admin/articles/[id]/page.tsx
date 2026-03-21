import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { isAdminAuthenticated } from "@/lib/auth";
import { getCategories } from "@/lib/queries";
import { updateArticleAction, deleteArticleAction } from "@/lib/server-actions";
import { db, articlesTable, eq } from "@/lib/db";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditArticlePage({ params }: Props) {
  const isAdmin = await isAdminAuthenticated();
  if (!isAdmin) redirect("/admin/login");

  const { id: idStr } = await params;
  const id = Number(idStr);
  if (!id || isNaN(id)) notFound();

  const [article] = await db.select().from(articlesTable).where(eq(articlesTable.id, id)).limit(1);
  if (!article) notFound();

  const categories = await getCategories();

  async function handleUpdate(formData: FormData) {
    "use server";
    const result = await updateArticleAction(id, formData);
    if (result.success) {
      redirect("/admin/articles");
    } else {
      redirect(`/admin/articles/${id}?error=${encodeURIComponent(result.error ?? "خطأ")}`);
    }
  }

  async function handleDelete(formData: FormData) {
    "use server";
    const result = await deleteArticleAction(id);
    if (result.success) {
      redirect("/admin/articles");
    } else {
      redirect(`/admin/articles/${id}?error=${encodeURIComponent(result.error ?? "خطأ")}`);
    }
  }

  return (
    <div className="max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Link href="/admin/articles" className="text-muted-foreground hover:text-primary">
            <ChevronLeft className="w-4 h-4 rotate-180" />
          </Link>
          <h1 className="text-2xl font-bold">تعديل الفتوى #{id}</h1>
        </div>
        <form action={handleDelete}>
          <button
            type="submit"
            className="px-4 py-2 text-sm border border-destructive text-destructive rounded-lg hover:bg-destructive/10 transition-colors"
            onClick={() => {}}
          >
            حذف الفتوى
          </button>
        </form>
      </div>

      <form action={handleUpdate} className="space-y-5">
        <div>
          <label className="block text-sm font-medium mb-2" htmlFor="question">السؤال *</label>
          <textarea
            id="question"
            name="question"
            rows={3}
            required
            defaultValue={article.question}
            className="w-full border border-border rounded-lg px-4 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2" htmlFor="answer">الإجابة *</label>
          <textarea
            id="answer"
            name="answer"
            rows={10}
            required
            defaultValue={article.answer}
            className="w-full border border-border rounded-lg px-4 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2" htmlFor="sources">المصادر</label>
          <textarea
            id="sources"
            name="sources"
            rows={2}
            defaultValue={article.sources ?? ""}
            className="w-full border border-border rounded-lg px-4 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2" htmlFor="categoryId">التصنيف</label>
          <select
            id="categoryId"
            name="categoryId"
            defaultValue={article.categoryId ?? ""}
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

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <label className="block text-sm font-medium" htmlFor="isPublished">منشور</label>
            <select
              id="isPublished"
              name="isPublished"
              defaultValue={article.isPublished ? "true" : "false"}
              className="border border-border rounded-lg px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="true">نعم</option>
              <option value="false">لا</option>
            </select>
          </div>
          <div className="flex items-center gap-3">
            <label className="block text-sm font-medium" htmlFor="isDisabled">مخفي</label>
            <select
              id="isDisabled"
              name="isDisabled"
              defaultValue={article.isDisabled ? "true" : "false"}
              className="border border-border rounded-lg px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="false">لا</option>
              <option value="true">نعم</option>
            </select>
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            className="px-6 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:opacity-90 transition-opacity"
          >
            حفظ التغييرات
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
