export const dynamic = "force-dynamic";

import Link from "next/link";
import { getStats, getCategories, getArticles, getSettings } from "@/lib/queries";
import { BookOpen, Search, Tag, FileText, ChevronLeft } from "lucide-react";

export default async function HomePage() {
  const [stats, rootCategories, settings] = await Promise.all([
    getStats(),
    getCategories(null),
    getSettings(),
  ]);

  const total = Number(stats.articles);
  const randomOffset = total > 6 ? Math.floor(Math.random() * (total - 6)) : 0;
  const recentArticles = await getArticles({ limit: 6, offset: randomOffset });

  const siteName = settings.site_name || "موسوعة الفتاوى الإسلامية";
  const siteDescription = settings.description || "مرجع شامل للفتاوى الإسلامية والأبحاث الشرعية";

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-b from-primary to-green-800 text-white py-10 md:py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">{siteName}</h1>
          <p className="text-lg md:text-xl text-white/80 mb-8">{siteDescription}</p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/search"
              className="bg-white text-primary font-semibold px-8 py-3 rounded-full hover:bg-gray-100 transition-colors flex items-center gap-2"
            >
              <Search className="w-5 h-5" />
              ابحث في الفتاوى
            </Link>
            <Link
              href="/categories"
              className="border-2 border-white text-white font-semibold px-8 py-3 rounded-full hover:bg-white/10 transition-colors flex items-center gap-2"
            >
              <Tag className="w-5 h-5" />
              التصنيفات
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-secondary border-b border-border">
        <div className="max-w-6xl mx-auto px-4 py-6 md:py-8 grid grid-cols-3 gap-2 text-center">
          <div className="min-w-0">
            <div className="text-2xl md:text-3xl font-bold text-primary">{Number(stats.articles).toLocaleString("ar-SA")}</div>
            <div className="text-muted-foreground text-xs md:text-sm mt-1">فتوى</div>
          </div>
          <div className="min-w-0">
            <div className="text-2xl md:text-3xl font-bold text-primary">{Number(stats.categories).toLocaleString("ar-SA")}</div>
            <div className="text-muted-foreground text-xs md:text-sm mt-1">تصنيف</div>
          </div>
          <div className="min-w-0">
            <div className="text-2xl md:text-3xl font-bold text-primary">{Number(stats.research).toLocaleString("ar-SA")}</div>
            <div className="text-muted-foreground text-xs md:text-sm mt-1">بحث</div>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 py-12 space-y-14">
        {/* Categories */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-foreground">التصنيفات الرئيسية</h2>
            <Link href="/categories" className="text-primary text-sm flex items-center gap-1 hover:underline">
              عرض الكل
              <ChevronLeft className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {rootCategories.slice(0, 10).map((cat) => (
              <Link
                key={cat.id}
                href={`/categories/${cat.slug}`}
                className="bg-card border border-border rounded-xl p-4 text-center hover:border-primary hover:shadow-sm transition-all group"
              >
                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:bg-primary/20 transition-colors">
                  <BookOpen className="w-5 h-5 text-primary" />
                </div>
                <p className="text-sm font-medium text-foreground leading-tight">{cat.title}</p>
              </Link>
            ))}
          </div>
        </section>

        {/* Recent Fatwas */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-foreground">فتاوى مختارة</h2>
            <Link href="/fatwas" className="text-primary text-sm flex items-center gap-1 hover:underline">
              عرض الكل
              <ChevronLeft className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recentArticles.articles.map((article) => (
              <Link
                key={article.id}
                href={`/fatwas/${article.slug}`}
                className="bg-card border border-border rounded-xl p-5 hover:border-primary hover:shadow-sm transition-all group"
              >
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-accent/20 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
                    <FileText className="w-4 h-4 text-accent" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground line-clamp-3 text-sm leading-relaxed group-hover:text-primary transition-colors">
                      {article.question}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
