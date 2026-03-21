export const dynamic = "force-dynamic";

import { getCategories } from "@/lib/queries";
import Link from "next/link";
import { BookOpen, ChevronLeft } from "lucide-react";

export default async function CategoriesPage() {
  const categories = await getCategories(null);

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-2">التصنيفات</h1>
      <p className="text-muted-foreground mb-8">تصفح الفتاوى حسب الموضوع</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/categories/${cat.slug}`}
            className="bg-card border border-border rounded-xl p-5 hover:border-primary hover:shadow-sm transition-all group"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center group-hover:bg-primary/20 transition-colors shrink-0">
                <BookOpen className="w-5 h-5 text-primary" />
              </div>
              <h2 className="font-semibold text-foreground group-hover:text-primary transition-colors">{cat.title}</h2>
            </div>
            <div className="flex items-center text-primary text-xs font-medium mt-2">
              عرض الفتاوى
              <ChevronLeft className="w-3 h-3 mr-1" />
            </div>
          </Link>
        ))}
      </div>

      {categories.length === 0 && (
        <div className="text-center py-16 text-muted-foreground">
          <p>لا توجد تصنيفات حالياً</p>
        </div>
      )}
    </div>
  );
}
