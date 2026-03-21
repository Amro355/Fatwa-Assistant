import { getAllArticlesAdmin } from "@/lib/queries";
import ArticleAdminRow from "@/components/admin/ArticleAdminRow";
import Link from "next/link";
import { ChevronLeft, Plus } from "lucide-react";

interface Props {
  searchParams: Promise<{ q?: string; page?: string }>;
}

export default async function AdminArticlesPage({ searchParams }: Props) {
  const { q, page } = await searchParams;
  const currentPage = Math.max(1, Number(page ?? 1));
  const limit = 50;
  const offset = (currentPage - 1) * limit;

  const { articles, total } = await getAllArticlesAdmin(limit, offset, q);
  const totalPages = Math.ceil(total / limit);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Link href="/admin" className="text-muted-foreground hover:text-primary">
            <ChevronLeft className="w-4 h-4 rotate-180" />
          </Link>
          <h1 className="text-2xl font-bold">إدارة الفتاوى</h1>
          <span className="text-sm text-muted-foreground">({total.toLocaleString("ar")} فتوى)</span>
        </div>
        <Link
          href="/admin/articles/new"
          className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:opacity-90 transition-opacity"
        >
          <Plus className="w-4 h-4" />
          فتوى جديدة
        </Link>
      </div>

      <form method="GET" className="mb-6">
        <div className="flex gap-2">
          <input
            type="text"
            name="q"
            defaultValue={q ?? ""}
            placeholder="ابحث في الفتاوى..."
            className="flex-1 border border-border rounded-lg px-4 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <button type="submit" className="px-4 py-2 bg-primary text-white rounded-lg text-sm hover:opacity-90">
            بحث
          </button>
          {q && (
            <Link href="/admin/articles" className="px-4 py-2 border border-border rounded-lg text-sm hover:bg-muted">
              إلغاء
            </Link>
          )}
        </div>
      </form>

      <div className="border border-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted">
            <tr>
              <th className="text-right px-4 py-3 font-medium text-muted-foreground">السؤال</th>
              <th className="text-center px-4 py-3 font-medium text-muted-foreground w-24">منشور</th>
              <th className="text-center px-4 py-3 font-medium text-muted-foreground w-24">مخفي</th>
              <th className="text-center px-4 py-3 font-medium text-muted-foreground w-24">تعديل</th>
              <th className="text-center px-4 py-3 font-medium text-muted-foreground w-24">عرض</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {articles.map((article) => (
              <ArticleAdminRow key={article.id} article={article} />
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex gap-2 justify-center mt-6">
          {currentPage > 1 && (
            <Link href={`/admin/articles?page=${currentPage - 1}${q ? `&q=${q}` : ""}`} className="px-3 py-2 border border-border rounded-lg text-sm hover:bg-muted">
              السابق
            </Link>
          )}
          <span className="px-3 py-2 text-sm text-muted-foreground">
            {currentPage} / {totalPages}
          </span>
          {currentPage < totalPages && (
            <Link href={`/admin/articles?page=${currentPage + 1}${q ? `&q=${q}` : ""}`} className="px-3 py-2 border border-border rounded-lg text-sm hover:bg-muted">
              التالي
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
