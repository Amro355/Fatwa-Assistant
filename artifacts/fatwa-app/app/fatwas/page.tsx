export const dynamic = "force-dynamic";

import { getArticles } from "@/lib/queries";
import Link from "next/link";
import { FileText } from "lucide-react";
import Pagination from "@/components/Pagination";
import { normalizeSalawat } from "@/lib/arabic-utils";

interface PageProps {
  searchParams: Promise<{ page?: string }>;
}

export default async function FatwasPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const pageSize = 24;
  const offset = (page - 1) * pageSize;

  const { articles, total } = await getArticles({ limit: pageSize, offset });

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-2">جميع الفتاوى</h1>
      <p className="text-muted-foreground mb-8">
        {Number(total).toLocaleString("ar-SA")} فتوى في قاعدة البيانات
      </p>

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

      <Pagination total={total} page={page} pageSize={pageSize} basePath="/fatwas" />
    </div>
  );
}
