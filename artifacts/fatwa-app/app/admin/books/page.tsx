export const dynamic = "force-dynamic";

import { getBooks } from "@/lib/queries";
import { isAdminAuthenticated } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, Plus, BookMarked, Pencil } from "lucide-react";
import DeleteBookButton from "@/components/admin/DeleteBookButton";

export default async function AdminBooksPage() {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) redirect("/admin/login");

  const books = await getBooks();

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="flex items-center gap-3 mb-6 flex-wrap">
        <Link href="/admin" className="text-muted-foreground hover:text-primary transition-colors">
          <ChevronLeft className="w-4 h-4 rotate-180" />
        </Link>
        <h1 className="text-2xl font-bold flex-1">كتب الشيخ</h1>
        <Link
          href="/admin/books/new"
          className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-primary/90 transition-colors"
        >
          <Plus className="w-4 h-4" />
          إضافة كتاب
        </Link>
      </div>

      {books.length === 0 ? (
        <div className="text-center py-20 border border-border rounded-xl text-muted-foreground">
          <BookMarked className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>لا توجد كتب بعد</p>
          <Link href="/admin/books/new" className="mt-4 inline-block text-primary text-sm hover:underline">
            أضف أول كتاب
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {books.map((book) => (
            <div
              key={book.id}
              className="bg-card border border-border rounded-xl p-4 flex items-start justify-between gap-4"
            >
              <div className="flex gap-4 flex-1 min-w-0">
                {book.coverUrl ? (
                  <img
                    src={book.coverUrl}
                    alt={book.title}
                    className="w-14 h-20 object-cover rounded-lg border border-border shrink-0"
                  />
                ) : (
                  <div className="w-14 h-20 bg-muted rounded-lg border border-border flex items-center justify-center shrink-0">
                    <BookMarked className="w-6 h-6 text-muted-foreground/40" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-foreground truncate">{book.title}</p>
                  {book.author && <p className="text-sm text-muted-foreground mt-0.5">{book.author}</p>}
                  {book.description && (
                    <p className="text-xs text-muted-foreground/70 mt-1 line-clamp-2">{book.description}</p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Link
                  href={`/admin/books/${book.id}/edit`}
                  className="flex items-center gap-1.5 px-3 py-2 border border-border rounded-lg text-sm hover:bg-muted hover:border-primary transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  تعديل
                </Link>
                <DeleteBookButton id={book.id} title={book.title} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
