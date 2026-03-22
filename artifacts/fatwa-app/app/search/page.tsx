export const dynamic = "force-dynamic";

import { searchArticlesScoped, type SearchScope } from "@/lib/queries";
import Link from "next/link";
import { Search, FileText, BookOpen, MessageCircle, Tag, BookMarked, ScrollText } from "lucide-react";
import Pagination from "@/components/Pagination";
import { normalizeSalawat } from "@/lib/arabic-utils";
import type { ComponentType } from "react";

interface SearchPageProps {
  searchParams: Promise<{ q?: string; page?: string; scope?: string }>;
}

const SCOPE_OPTIONS: { value: SearchScope; label: string; desc: string; icon: ComponentType<{ className?: string }> }[] = [
  { value: "all",      label: "الكل",          desc: "البحث في جميع الحقول",    icon: Search },
  { value: "title",    label: "العناوين",       desc: "عناوين الفتاوى فقط",      icon: BookOpen },
  { value: "question", label: "الأسئلة",        desc: "نص السؤال فقط",            icon: MessageCircle },
  { value: "category", label: "التصنيفات",      desc: "أسماء التصنيفات فقط",      icon: Tag },
  { value: "answer",   label: "الإجابات",       desc: "نص الإجابة فقط",           icon: ScrollText },
  { value: "sources",  label: "المصادر",        desc: "المراجع والمصادر فقط",     icon: BookMarked },
];

const VALID_SCOPES = new Set<string>(SCOPE_OPTIONS.map((o) => o.value));

function resolveScope(raw?: string): SearchScope {
  if (raw && VALID_SCOPES.has(raw)) return raw as SearchScope;
  return "all";
}

function scopeLabel(scope: SearchScope): string {
  return SCOPE_OPTIONS.find((o) => o.value === scope)?.desc ?? "الكل";
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const query = params.q?.trim() || "";
  const scope = resolveScope(params.scope);
  const page = Math.max(1, Number(params.page) || 1);
  const pageSize = 20;
  const offset = (page - 1) * pageSize;

  const { articles, total } = query
    ? await searchArticlesScoped(query, scope, pageSize, offset)
    : { articles: [], total: 0 };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl sm:text-3xl font-bold mb-6">البحث المتقدم</h1>

      <form method="GET" action="/search" className="mb-6 space-y-4">
        {/* Search input row */}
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

        {/* Scope filter pills */}
        <div>
          <p className="text-xs text-muted-foreground mb-2 font-medium">نطاق البحث:</p>
          <div className="flex flex-wrap gap-2">
            {SCOPE_OPTIONS.map(({ value, label, icon: Icon }) => {
              const isActive = scope === value;
              return (
                <label
                  key={value}
                  title={SCOPE_OPTIONS.find((o) => o.value === value)?.desc}
                  className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-sm font-medium cursor-pointer select-none transition-all ${
                    isActive
                      ? "bg-primary text-white border-primary shadow-sm"
                      : "bg-card text-foreground border-border hover:border-primary/60 hover:bg-primary/5"
                  }`}
                >
                  <input
                    type="radio"
                    name="scope"
                    value={value}
                    defaultChecked={isActive}
                    className="sr-only"
                  />
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  {label}
                </label>
              );
            })}
          </div>
        </div>
      </form>

      {/* Results summary */}
      {query && (
        <div className="mb-4 flex items-center gap-2 flex-wrap">
          {total > 0 ? (
            <span className="text-muted-foreground text-sm">
              تم العثور على{" "}
              <strong className="text-foreground">{Number(total).toLocaleString("ar-SA")}</strong>{" "}
              نتيجة عن &quot;{query}&quot; في{" "}
              <span className="text-primary font-medium">{scopeLabel(scope)}</span>
            </span>
          ) : (
            <span className="text-destructive text-sm">
              لم يتم العثور على فتوى مطابقة في{" "}
              <span className="font-medium">{scopeLabel(scope)}</span>
            </span>
          )}
        </div>
      )}

      {/* Results list */}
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
                <div className="min-w-0">
                  <p className="font-medium text-foreground group-hover:text-primary transition-colors leading-relaxed">
                    {normalizeSalawat(article.question)}
                  </p>
                  {scope !== "question" && scope !== "title" && (
                    <p className="text-muted-foreground text-sm mt-2 line-clamp-2">
                      {normalizeSalawat(article.answer)}
                    </p>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Empty search state */}
      {!query && (
        <div className="text-center py-16 text-muted-foreground">
          <Search className="w-16 h-16 mx-auto mb-4 opacity-30" />
          <p className="text-lg">ابحث عن أي فتوى إسلامية</p>
          <p className="text-sm mt-1 opacity-70">استخدم نطاق البحث للتحديد</p>
        </div>
      )}

      <Pagination
        total={total}
        page={page}
        pageSize={pageSize}
        basePath="/search"
        queryParams={query ? { q: query, scope } : {}}
      />
    </div>
  );
}
