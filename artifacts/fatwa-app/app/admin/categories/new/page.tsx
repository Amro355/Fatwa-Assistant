import { redirect } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { isAdminAuthenticated } from "@/lib/auth";
import { getCategories } from "@/lib/queries";
import { createCategoryAction } from "@/lib/server-actions";

export default async function NewCategoryPage() {
  const isAdmin = await isAdminAuthenticated();
  if (!isAdmin) redirect("/admin/login");

  const categories = await getCategories();
  const roots = categories.filter((c) => c.level === 1);

  async function handleCreate(formData: FormData) {
    "use server";
    const result = await createCategoryAction(formData);
    if (result.success) {
      redirect("/admin/categories");
    } else {
      redirect(`/admin/categories/new?error=${encodeURIComponent(result.error ?? "خطأ")}`);
    }
  }

  return (
    <div className="max-w-xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin/categories" className="text-muted-foreground hover:text-primary">
          <ChevronLeft className="w-4 h-4 rotate-180" />
        </Link>
        <h1 className="text-2xl font-bold">إضافة تصنيف جديد</h1>
      </div>

      <form action={handleCreate} className="space-y-5">
        <div>
          <label className="block text-sm font-medium mb-2" htmlFor="title">اسم التصنيف *</label>
          <input
            id="title"
            name="title"
            type="text"
            required
            className="w-full border border-border rounded-lg px-4 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary"
            placeholder="أدخل اسم التصنيف..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2" htmlFor="parentId">التصنيف الرئيسي (اختياري)</label>
          <select
            id="parentId"
            name="parentId"
            className="w-full border border-border rounded-lg px-4 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="">بدون (تصنيف رئيسي)</option>
            {roots.map((cat) => (
              <option key={cat.id} value={cat.id}>{cat.title}</option>
            ))}
          </select>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            className="px-6 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:opacity-90 transition-opacity"
          >
            حفظ التصنيف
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
