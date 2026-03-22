export const dynamic = "force-dynamic";

import { getArticleBySlug, getCategoryById, getCategoryBreadcrumb } from "@/lib/queries";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Home, Tag, BookOpen } from "lucide-react";
import FatwaActions from "@/components/FatwaActions";
import ReportButton from "@/components/ReportButton";
import { normalizeSalawat } from "@/lib/arabic-utils";
import type { Metadata } from "next";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) return { title: "غير موجود" };
  return {
    title: article.question.substring(0, 80),
    description: article.answer.substring(0, 160),
  };
}

export default async function FatwaPage({ params }: PageProps) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) notFound();

  const category = article.categoryId ? await getCategoryById(article.categoryId) : null;
  const breadcrumb = category ? await getCategoryBreadcrumb(category.id) : [];

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1 text-sm text-muted-foreground mb-6 flex-wrap">
        <Link href="/" className="hover:text-primary transition-colors flex items-center gap-1">
          <Home className="w-3.5 h-3.5" />
          الرئيسية
        </Link>
        <ChevronLeft className="w-3.5 h-3.5" />
        <Link href="/fatwas" className="hover:text-primary transition-colors">الفتاوى</Link>
        {breadcrumb.map((crumb) => (
          <span key={crumb.id} className="contents">
            <ChevronLeft className="w-3.5 h-3.5" />
            <Link href={`/categories/${crumb.slug}`} className="hover:text-primary transition-colors">
              {crumb.title}
            </Link>
          </span>
        ))}
      </nav>

      <article className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
        {/* Question */}
        <div className="bg-primary/5 border-b border-border p-6 md:p-8">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center shrink-0 text-white font-bold text-sm mt-0.5">
              س
            </div>
            <div>
              <h1 className="fatwa-question text-xl md:text-2xl font-bold text-foreground leading-relaxed">
                {normalizeSalawat(article.question)}
              </h1>
              {category && (
                <Link
                  href={`/categories/${category.slug}`}
                  className="inline-flex items-center gap-1 mt-3 text-xs text-primary bg-primary/10 px-3 py-1 rounded-full hover:bg-primary/20 transition-colors"
                >
                  <Tag className="w-3 h-3" />
                  {category.title}
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Answer */}
        <div className="p-6 md:p-8">
          <div className="flex items-start gap-3 mb-4">
            <div className="w-10 h-10 bg-accent rounded-full flex items-center justify-center shrink-0 text-white font-bold text-sm">
              ج
            </div>
            <h2 className="text-lg font-semibold text-foreground mt-2">الجواب</h2>
          </div>
          <div className="fatwa-answer text-foreground text-base whitespace-pre-wrap mr-13 pr-12">
            {normalizeSalawat(article.answer)}
          </div>
        </div>

        {article.sources && (
          <div className="border-t border-border p-6 md:p-8 bg-muted/30">
            <div className="flex items-center gap-2 mb-3">
              <BookOpen className="w-4 h-4 text-primary" />
              <h3 className="font-semibold text-foreground">المصادر</h3>
            </div>
            <p className="text-muted-foreground text-sm leading-relaxed">{normalizeSalawat(article.sources!)}</p>
          </div>
        )}

        <div className="border-t border-border p-4 md:p-6">
          <FatwaActions articleId={article.id} question={article.question} answer={article.answer} />
        </div>
      </article>

      <div className="mt-4 flex justify-end">
        <ReportButton articleId={article.id} />
      </div>

      <div className="mt-6 flex justify-between">
        <Link
          href="/fatwas"
          className="flex items-center gap-2 text-primary hover:underline text-sm"
        >
          <ChevronLeft className="w-4 h-4 rotate-180" />
          العودة إلى قائمة الفتاوى
        </Link>
        {category && (
          <Link
            href={`/categories/${category.slug}`}
            className="flex items-center gap-2 text-primary hover:underline text-sm"
          >
            المزيد من فتاوى {category.title}
            <ChevronLeft className="w-4 h-4" />
          </Link>
        )}
      </div>
    </div>
  );
}
