export const dynamic = "force-dynamic";

import { getArticleBySlug, getCategoryById, getCategoryBreadcrumb } from "@/lib/queries";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Home, Tag, BookOpen, ChevronRight } from "lucide-react";
import FatwaActions from "@/components/FatwaActions";
import ReportButton from "@/components/ReportButton";
import SourcesList from "@/components/SourcesList";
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
    <div className="max-w-4xl mx-auto px-4 py-8">

      {/* Breadcrumb */}
      <nav className="flex items-center gap-1 text-sm text-muted-foreground mb-6 flex-wrap overflow-hidden">
        <Link href="/" className="hover:text-primary transition-colors flex items-center gap-1 shrink-0">
          <Home className="w-3.5 h-3.5" />
          <span className="hidden xs:inline">الرئيسية</span>
        </Link>
        <ChevronLeft className="w-3.5 h-3.5 opacity-40 shrink-0" />
        <Link href="/fatwas" className="hover:text-primary transition-colors shrink-0">الفتاوى</Link>
        {breadcrumb.map((crumb) => (
          <span key={crumb.id} className="contents">
            <ChevronLeft className="w-3.5 h-3.5 opacity-40 shrink-0" />
            <Link
              href={`/categories/${crumb.slug}`}
              className="hover:text-primary transition-colors max-w-[120px] truncate"
              title={crumb.title}
            >
              {crumb.title}
            </Link>
          </span>
        ))}
      </nav>

      <article className="rounded-3xl overflow-hidden shadow-md border border-border bg-card">

        {/* ── Question Banner ── */}
        <div className="relative bg-gradient-to-bl from-primary/90 to-primary px-6 md:px-10 py-8 md:py-10 overflow-hidden">
          {/* Decorative circles */}
          <div className="absolute top-0 left-0 w-48 h-48 rounded-full bg-white/5 -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
          <div className="absolute bottom-0 right-0 w-64 h-64 rounded-full bg-white/5 translate-x-1/3 translate-y-1/3 pointer-events-none" />

          {/* Label */}
          <div className="flex items-center gap-2 mb-5">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-white/20 text-white text-sm font-bold select-none">س</span>
            <span className="text-white/80 text-sm font-medium tracking-wide">السـؤال</span>
          </div>

          {/* Question text */}
          <h1 className="fatwa-question text-white text-xl md:text-2xl font-bold leading-relaxed relative z-10">
            {normalizeSalawat(article.question)}
          </h1>

          {/* Category tag */}
          {category && (
            <div className="mt-5">
              <Link
                href={`/categories/${category.slug}`}
                className="inline-flex items-center gap-1.5 bg-white/15 hover:bg-white/25 text-white/90 text-xs px-3 py-1.5 rounded-full transition-colors"
              >
                <Tag className="w-3 h-3" />
                {category.title}
              </Link>
            </div>
          )}
        </div>

        {/* ── Answer Section ── */}
        <div className="px-6 md:px-10 py-8">
          {/* Answer label */}
          <div className="flex items-center gap-3 mb-6">
            <div className="w-1 h-8 rounded-full bg-primary" />
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary text-sm font-bold select-none">ج</span>
              <h2 className="text-lg font-bold text-foreground">الجـواب</h2>
            </div>
          </div>

          {/* Answer body */}
          <div className="fatwa-answer text-foreground text-base leading-[2.1] whitespace-pre-wrap pr-5 border-r-2 border-primary/20 mr-1">
            {normalizeSalawat(article.answer)}
          </div>
        </div>

        {/* ── Sources ── */}
        {article.sources && (
          <div className="mx-6 md:mx-10 mb-6 rounded-2xl bg-muted/50 border border-border px-6 py-5">
            <div className="flex items-center gap-2 mb-3 text-primary">
              <BookOpen className="w-4 h-4" />
              <h3 className="font-bold text-sm">المصـادر والمراجع</h3>
            </div>
            <SourcesList sources={article.sources!} />
          </div>
        )}

        {/* ── Actions ── */}
        <div className="border-t border-border px-6 md:px-10 py-4">
          <FatwaActions articleId={article.id} question={article.question} answer={article.answer} sources={article.sources} />
        </div>
      </article>

      {/* ── Footer nav ── */}
      <div className="mt-5 flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/fatwas"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
            قائمة الفتاوى
          </Link>
          <ReportButton articleId={article.id} />
        </div>

        {category && (
          <Link
            href={`/categories/${category.slug}`}
            className="inline-flex items-center gap-1.5 text-sm bg-primary/8 hover:bg-primary/15 text-primary px-4 py-2 rounded-xl transition-colors"
          >
            فتاوى {category.title}
            <ChevronLeft className="w-4 h-4" />
          </Link>
        )}
      </div>
    </div>
  );
}
