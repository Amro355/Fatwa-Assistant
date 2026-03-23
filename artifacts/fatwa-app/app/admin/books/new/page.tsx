import { isAdminAuthenticated } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import BookForm from "@/components/admin/BookForm";

export default async function NewBookPage() {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) redirect("/admin/login");

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin/books" className="text-muted-foreground hover:text-primary transition-colors">
          <ChevronLeft className="w-4 h-4 rotate-180" />
        </Link>
        <h1 className="text-2xl font-bold">إضافة كتاب جديد</h1>
      </div>
      <BookForm mode="create" />
    </div>
  );
}
