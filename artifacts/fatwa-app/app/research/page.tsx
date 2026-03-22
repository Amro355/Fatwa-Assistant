export const dynamic = "force-dynamic";

import { getResearchDocuments } from "@/lib/queries";
import Link from "next/link";
import { BookOpen, ChevronLeft, ScrollText } from "lucide-react";
import { normalizeSalawat } from "@/lib/arabic-utils";

export default async function ResearchPage() {
  const documents = await getResearchDocuments();

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">

      {/* Page Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
            <ScrollText className="w-5 h-5" />
          </div>
          <h1 className="text-3xl font-bold">الأبحاث الإسلامية</h1>
        </div>
        <p className="text-muted-foreground text-sm pr-13">
          دراسات وأبحاث معمّقة في الفقه الإسلامي والعلوم الشرعية
          {documents.length > 0 && (
            <span className="mr-2 inline-flex items-center justify-center bg-primary/10 text-primary text-xs px-2 py-0.5 rounded-full font-medium">
              {documents.length} بحث
            </span>
          )}
        </p>
      </div>

      {documents.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">
          <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
            <BookOpen className="w-10 h-10 opacity-30" />
          </div>
          <p className="font-medium mb-1">لا توجد أبحاث متاحة</p>
          <p className="text-sm opacity-70">يمكنك استيراد الأبحاث من لوحة الإدارة</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {documents.map((doc, index) => (
            <Link
              key={doc.id}
              href={`/research/${doc.slug}`}
              className="group relative bg-card border border-border rounded-2xl overflow-hidden hover:shadow-md hover:border-primary/40 transition-all duration-200"
            >
              {/* Top accent bar */}
              <div className="h-1 bg-gradient-to-l from-primary/60 to-primary w-0 group-hover:w-full transition-all duration-300 rounded-none" />

              <div className="p-6">
                {/* Number badge */}
                <div className="flex items-start gap-4">
                  <div className="shrink-0 w-10 h-10 rounded-xl bg-primary/8 group-hover:bg-primary/15 transition-colors flex items-center justify-center">
                    <span className="text-primary font-bold text-sm">{index + 1}</span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <h2 className="font-bold text-foreground group-hover:text-primary transition-colors mb-2 leading-snug line-clamp-2">
                      {normalizeSalawat(doc.title)}
                    </h2>
                    <p className="text-muted-foreground text-sm line-clamp-3 leading-relaxed">
                      {normalizeSalawat(doc.content.substring(0, 220))}
                    </p>
                  </div>
                </div>

                {/* Footer */}
                <div className="mt-4 flex items-center justify-end">
                  <span className="inline-flex items-center gap-1 text-xs text-primary opacity-0 group-hover:opacity-100 transition-opacity font-medium">
                    قراءة البحث
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
