export const dynamic = "force-dynamic";

import { getResearchDocuments } from "@/lib/queries";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import { normalizeSalawat } from "@/lib/arabic-utils";

export default async function ResearchPage() {
  const documents = await getResearchDocuments();

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-2">الأبحاث الإسلامية</h1>
      <p className="text-muted-foreground mb-8">دراسات وأبحاث في الفقه الإسلامي</p>

      {documents.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <BookOpen className="w-16 h-16 mx-auto mb-4 opacity-30" />
          <p>لا توجد أبحاث متاحة حالياً</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {documents.map((doc) => (
            <Link
              key={doc.id}
              href={`/research/${doc.slug}`}
              className="bg-card border border-border rounded-xl p-6 hover:border-primary hover:shadow-sm transition-all group"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center shrink-0 group-hover:bg-primary/20 transition-colors">
                  <BookOpen className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h2 className="font-bold text-foreground group-hover:text-primary transition-colors mb-2">
                    {normalizeSalawat(doc.title)}
                  </h2>
                  <p className="text-muted-foreground text-sm line-clamp-3 leading-relaxed">
                    {normalizeSalawat(doc.content.substring(0, 200))}...
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
