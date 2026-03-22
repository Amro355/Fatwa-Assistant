export const dynamic = "force-dynamic";

import { searchArticles } from "@/lib/queries";
import Link from "next/link";
import { Search, FileText } from "lucide-react";
import Pagination from "@/components/Pagination";
import { normalizeSalawat } from "@/lib/arabic-utils";

interface SearchPageProps {
  searchParams: Promise<{ q?: string; page?: string }>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const query = params.q?.trim() || "";
  const page = Math.max(1, Number(params.page) || 1);
  const pageSize = 20;
  const offset = (page - 1) * pageSize;

  const { articles, total } = query
    ? await searchArticles(query, pageSize, offset)
    : { articles: [], total: 0 };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-6">البحث في الفتاوى</h1>

      <form method="GET" action="/search" className="mb-8">
        <div className="flex gap-2">
          <input
            type="search"
            name="q"
            defaultValue={query}
            placeholder="اكتب كلمة أو سؤالاً للبحث..."
            className="flex-1 border border-border rounded-xl px-4 py-3 bg-card text-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 text-base"
            autoFocus
          />
          <button
            type="submit"
            className="bg-primary text-white px-3 sm:px-6 py-3 rounded-xl font-medium hover:bg-primary/90 transition-colors flex items-center gap-2 shrink-0 min-w-[44px]"
          >
            <Search className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">بحث</span>
          </button>
        </div>
      </form>

      {query && (
        <div className="mb-4 text-muted-foreground text-sm">
          {total > 0 ? (
            <span>
              تم العثور على <strong className="text-foreground">{Number(total).toLocaleString("ar-SA")}</strong> نتيجة للبحث عن "{query}"
            </span>
          ) : (
            <span className="text-destructive">لم يتم العثور على فتوى مطابقة في قاعدة البيانات</span>
          )}
        </div>
      )}

      {articles.length > 0 && (
        <div className="space-y-3">
          {articles.map((article) => (
            <Link
              key={article.id}
              href={`/fatwas/${article.slug}`}
              className="block bg-card border border-border rounded-xl p-5 hover:border-primary hover:shadow-sm transition-all group"
            >
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-accent/20 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
                  <FileText className="w-4 h-4 text-accent" />
                </div>
                <div>
                  <p className="font-medium text-foreground group-hover:text-primary transition-colors leading-relaxed">
                    {normalizeSalawat(article.question)}
                  </p>
                  <p className="text-muted-foreground text-sm mt-2 line-clamp-2">{normalizeSalawat(article.answer)}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {!query && (
        <div className="text-center py-16 text-muted-foreground">
          <Search className="w-16 h-16 mx-auto mb-4 opacity-30" />
          <p className="text-lg">ابحث عن أي فتوى إسلامية</p>
        </div>
      )}

      <Pagination
        total={total}
        page={page}
        pageSize={pageSize}
        basePath="/search"
        queryParams={query ? { q: query } : {}}
      />
    </div>
  );
}
