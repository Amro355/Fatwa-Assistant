export const dynamic = "force-dynamic";

import { getBooks } from "@/lib/queries";
import { BookMarked, ExternalLink } from "lucide-react";

export default async function BooksPage() {
  const books = await getBooks();

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">كتب الشيخ</h1>
        <p className="text-muted-foreground mt-1">مؤلفات وإصدارات الشيخ</p>
      </div>

      {books.length === 0 ? (
        <div className="text-center py-24 text-muted-foreground">
          <BookMarked className="w-14 h-14 mx-auto mb-4 opacity-30" />
          <p>لا توجد كتب متاحة حالياً</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {books.map((book) => (
            <div
              key={book.id}
              className="bg-card border border-border rounded-2xl overflow-hidden hover:shadow-md hover:border-primary/40 transition-all group"
            >
              {book.coverUrl ? (
                <div className="h-52 overflow-hidden bg-muted">
                  <img
                    src={book.coverUrl}
                    alt={book.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
              ) : (
                <div className="h-52 bg-primary/5 flex items-center justify-center">
                  <BookMarked className="w-16 h-16 text-primary/20" />
                </div>
              )}
              <div className="p-5">
                <h2 className="font-bold text-foreground text-lg leading-snug">{book.title}</h2>
                {book.author && (
                  <p className="text-sm text-primary mt-1">{book.author}</p>
                )}
                {book.description && (
                  <p className="text-sm text-muted-foreground mt-2 line-clamp-3 leading-relaxed">
                    {book.description}
                  </p>
                )}
                {book.externalUrl && (
                  <a
                    href={book.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    تصفح الكتاب
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
