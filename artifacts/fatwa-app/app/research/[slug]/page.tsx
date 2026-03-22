export const dynamic = "force-dynamic";

import { getResearchDocumentBySlug } from "@/lib/queries";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ChevronRight, Home, BookOpen, ScrollText } from "lucide-react";
import { normalizeSalawat } from "@/lib/arabic-utils";
import type { Metadata } from "next";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const doc = await getResearchDocumentBySlug(slug);
  if (!doc) return { title: "غير موجود" };
  return {
    title: doc.title,
    description: doc.content.substring(0, 160),
  };
}

export default async function ResearchDocPage({ params }: PageProps) {
  const { slug } = await params;
  const doc = await getResearchDocumentBySlug(slug);
  if (!doc) notFound();

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">

      {/* Breadcrumb */}
      <nav className="flex items-center gap-1 text-sm text-muted-foreground mb-6 flex-wrap">
        <Link href="/" className="hover:text-primary transition-colors flex items-center gap-1">
          <Home className="w-3.5 h-3.5" />
          الرئيسية
        </Link>
        <ChevronLeft className="w-3.5 h-3.5 opacity-40" />
        <Link href="/research" className="hover:text-primary transition-colors">الأبحاث</Link>
        <ChevronLeft className="w-3.5 h-3.5 opacity-40" />
        <span className="text-foreground font-medium line-clamp-1">{doc.title}</span>
      </nav>

      <article className="rounded-3xl overflow-hidden shadow-md border border-border bg-card">

        {/* ── Title Banner ── */}
        <div className="relative bg-gradient-to-bl from-primary/90 to-primary px-6 md:px-10 py-8 md:py-10 overflow-hidden">
          {/* Decorative circles */}
          <div className="absolute top-0 left-0 w-48 h-48 rounded-full bg-white/5 -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
          <div className="absolute bottom-0 right-0 w-64 h-64 rounded-full bg-white/5 translate-x-1/3 translate-y-1/3 pointer-events-none" />

          {/* Label */}
          <div className="flex items-center gap-2 mb-5">
            <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-white/20 text-white">
              <ScrollText className="w-4 h-4" />
            </div>
            <span className="text-white/80 text-sm font-medium tracking-wide">بحـث إسلامي</span>
          </div>

          {/* Title */}
          <h1 className="text-white text-2xl md:text-3xl font-bold leading-relaxed relative z-10">
            {normalizeSalawat(doc.title)}
          </h1>
        </div>

        {/* ── Content ── */}
        <div className="px-6 md:px-10 py-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-1 h-8 rounded-full bg-primary" />
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary">
                <BookOpen className="w-4 h-4" />
              </span>
              <h2 className="text-lg font-bold text-foreground">محتوى البحث</h2>
            </div>
          </div>

          <div className="text-foreground text-base leading-[2.1] whitespace-pre-wrap pr-5 border-r-2 border-primary/20 mr-1">
            {normalizeSalawat(doc.content)}
          </div>
        </div>

        {/* ── Sources ── */}
        {doc.sources && (
          <div className="mx-6 md:mx-10 mb-6 rounded-2xl bg-muted/50 border border-border px-6 py-5">
            <div className="flex items-center gap-2 mb-3 text-primary">
              <BookOpen className="w-4 h-4" />
              <h3 className="font-bold text-sm">المصـادر والمراجع</h3>
            </div>
            <p className="text-muted-foreground text-sm leading-relaxed">
              {normalizeSalawat(doc.sources!)}
            </p>
          </div>
        )}

        {/* ── Footer ── */}
        <div className="border-t border-border px-6 md:px-10 py-4">
          <Link
            href="/research"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
            قائمة الأبحاث
          </Link>
        </div>
      </article>
    </div>
  );
}
