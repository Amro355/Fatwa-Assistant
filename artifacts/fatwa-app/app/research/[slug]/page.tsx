export const dynamic = "force-dynamic";

import { getResearchDocumentBySlug } from "@/lib/queries";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Home, BookOpen } from "lucide-react";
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
    <div className="max-w-4xl mx-auto px-4 py-10">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1 text-sm text-muted-foreground mb-6 flex-wrap">
        <Link href="/" className="hover:text-primary transition-colors flex items-center gap-1">
          <Home className="w-3.5 h-3.5" />
          الرئيسية
        </Link>
        <ChevronLeft className="w-3.5 h-3.5" />
        <Link href="/research" className="hover:text-primary transition-colors">الأبحاث</Link>
        <ChevronLeft className="w-3.5 h-3.5" />
        <span className="text-foreground font-medium">{doc.title}</span>
      </nav>

      <article className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
        <div className="bg-primary/5 border-b border-border p-6 md:p-8">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center shrink-0 text-white">
              <BookOpen className="w-6 h-6" />
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground leading-tight">{normalizeSalawat(doc.title)}</h1>
          </div>
        </div>

        <div className="p-6 md:p-8">
          <div className="arabic-content text-foreground text-base whitespace-pre-wrap">
            {normalizeSalawat(doc.content)}
          </div>
        </div>

        {doc.sources && (
          <div className="border-t border-border p-6 md:p-8 bg-muted/30">
            <div className="flex items-center gap-2 mb-3">
              <BookOpen className="w-4 h-4 text-primary" />
              <h3 className="font-semibold text-foreground">المصادر</h3>
            </div>
            <p className="text-muted-foreground text-sm leading-relaxed">{normalizeSalawat(doc.sources!)}</p>
          </div>
        )}
      </article>

      <div className="mt-8">
        <Link href="/research" className="flex items-center gap-2 text-primary hover:underline text-sm">
          <ChevronLeft className="w-4 h-4 rotate-180" />
          العودة إلى الأبحاث
        </Link>
      </div>
    </div>
  );
}
