export const dynamic = "force-dynamic";

import { getCategoryBySlug, getCategories, getArticles, getCategoryBreadcrumb } from "@/lib/queries";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookOpen, FileText, ChevronLeft, Home } from "lucide-react";
import Pagination from "@/components/Pagination";
import { normalizeSalawat } from "@/lib/arabic-utils";

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}

export default async function CategoryPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const pageSize = 20;
  const offset = (page - 1) * pageSize;

  const category = await getCategoryBySlug(slug);
  if (!category) notFound();

  const [subCategories, { articles, total }, breadcrumb] = await Promise.all([
    getCategories(category.id),
    getArticles({ categoryId: category.id, limit: pageSize, offset }),
    getCategoryBreadcrumb(category.id),
  ]);

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1 text-sm text-muted-foreground mb-6 flex-wrap">
        <Link href="/" className="hover:text-primary transition-colors flex items-center gap-1">
          <Home className="w-3.5 h-3.5" />
          الرئيسية
        </Link>
        <ChevronLeft className="w-3.5 h-3.5" />
        <Link href="/categories" className="hover:text-primary transition-colors">التصنيفات</Link>
        {breadcrumb.slice(0, -1).map((crumb) => (
          <span key={crumb.id} className="contents">
            <ChevronLeft className="w-3.5 h-3.5" />
            <Link href={`/categories/${crumb.slug}`} className="hover:text-primary transition-colors">
              {crumb.title}
            </Link>
          </span>
        ))}
        <ChevronLeft className="w-3.5 h-3.5" />
        <span className="text-foreground font-medium">{category.title}</span>
      </nav>

      <h1 className="text-3xl font-bold mb-2">{category.title}</h1>
      {total > 0 && (
        <p className="text-muted-foreground mb-8">
          {Number(total).toLocaleString("ar-SA")} فتوى في هذا التصنيف
        </p>
      )}

      {/* Subcategories */}
      {subCategories.length > 0 && (
        <section className="mb-10">
          <h2 className="text-xl font-bold mb-4">التصنيفات الفرعية</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {subCategories.map((sub) => (
              <Link
                key={sub.id}
                href={`/categories/${sub.slug}`}
                className="bg-card border border-border rounded-xl p-4 hover:border-primary hover:shadow-sm transition-all group text-center"
              >
                <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-2 group-hover:bg-primary/20 transition-colors">
                  <BookOpen className="w-4 h-4 text-primary" />
                </div>
                <p className="text-sm font-medium text-foreground group-hover:text-primary transition-colors leading-tight">
                  {sub.title}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Articles */}
      {articles.length > 0 && (
        <section>
          <h2 className="text-xl font-bold mb-4">الفتاوى</h2>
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
                    <p className="text-muted-foreground text-sm mt-1 line-clamp-2">{normalizeSalawat(article.answer)}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {articles.length === 0 && subCategories.length === 0 && (
        <div className="text-center py-16 text-muted-foreground">
          <p>لا توجد فتاوى في هذا التصنيف حالياً</p>
        </div>
      )}

      <Pagination
        total={total}
        page={page}
        pageSize={pageSize}
        basePath={`/categories/${slug}`}
      />
    </div>
  );
}
