import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { isAdminAuthenticated } from "@/lib/auth";
import { updateCategoryAction } from "@/lib/server-actions";
import { db, categoriesTable, eq } from "@/lib/db";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditCategoryPage({ params }: Props) {
  const isAdmin = await isAdminAuthenticated();
  if (!isAdmin) redirect("/admin/login");

  const { id: idStr } = await params;
  const id = Number(idStr);
  if (!id || isNaN(id)) notFound();

  const [category] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, id)).limit(1);
  if (!category) notFound();

  async function handleUpdate(formData: FormData) {
    "use server";
    const result = await updateCategoryAction(id, formData);
    if (result.success) {
      redirect("/admin/categories");
    } else {
      redirect(`/admin/categories/${id}?error=${encodeURIComponent(result.error ?? "خطأ")}`);
    }
  }

  return (
    <div className="max-w-xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin/categories" className="text-muted-foreground hover:text-primary">
          <ChevronLeft className="w-4 h-4 rotate-180" />
        </Link>
        <h1 className="text-2xl font-bold">تعديل التصنيف</h1>
      </div>

      <div className="mb-4 text-sm text-muted-foreground">
        المستوى: {category.level === 1 ? "رئيسي" : "فرعي"} · المعرّف: {id}
      </div>

      <form action={handleUpdate} className="space-y-5">
        <div>
          <label className="block text-sm font-medium mb-2" htmlFor="title">اسم التصنيف *</label>
          <input
            id="title"
            name="title"
            type="text"
            required
            defaultValue={category.title}
            className="w-full border border-border rounded-lg px-4 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            className="px-6 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:opacity-90 transition-opacity"
          >
            حفظ التغييرات
          </button>
          <Link
            href="/admin/categories"
            className="px-6 py-2 border border-border rounded-lg text-sm hover:bg-muted transition-colors"
          >
            إلغاء
          </Link>
        </div>
      </form>
    </div>
  );
}
