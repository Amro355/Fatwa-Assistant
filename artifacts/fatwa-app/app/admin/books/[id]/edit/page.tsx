export const dynamic = "force-dynamic";

import { isAdminAuthenticated } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { getBookById } from "@/lib/queries";
import BookForm from "@/components/admin/BookForm";

export default async function EditBookPage({ params }: { params: Promise<{ id: string }> }) {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) redirect("/admin/login");

  const { id } = await params;
  const numId = Number(id);
  if (isNaN(numId)) notFound();

  const book = await getBookById(numId);
  if (!book) notFound();

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin/books" className="text-muted-foreground hover:text-primary transition-colors">
          <ChevronLeft className="w-4 h-4 rotate-180" />
        </Link>
        <h1 className="text-2xl font-bold">تعديل الكتاب</h1>
      </div>
      <BookForm mode="edit" book={book} />
    </div>
  );
}
