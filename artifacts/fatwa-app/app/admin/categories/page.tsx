import { getCategories } from "@/lib/queries";
import { db, categoriesTable, articlesTable } from "@/lib/db";
import { eq, count, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, Trash2, Pencil, Plus } from "lucide-react";
import { isAdminAuthenticated } from "@/lib/auth";

async function deleteCategory(id: number): Promise<{ error?: string }> {
  "use server";
  const isAdmin = await isAdminAuthenticated();
  if (!isAdmin) return { error: "غير مصرح" };

  const [articleCount] = await db.select({ count: count() }).from(articlesTable).where(eq(articlesTable.categoryId, id));
  if ((articleCount?.count ?? 0) > 0) {
    return { error: "لا يمكن حذف التصنيف لوجود فتاوى مرتبطة به" };
  }
  const [childCount] = await db.select({ count: count() }).from(categoriesTable).where(eq(categoriesTable.parentId, id));
  if ((childCount?.count ?? 0) > 0) {
    return { error: "لا يمكن حذف التصنيف لوجود تصنيفات فرعية" };
  }
  await db.delete(categoriesTable).where(eq(categoriesTable.id, id));
  revalidatePath("/admin/categories");
  revalidatePath("/categories");
  return {};
}

async function handleDelete(formData: FormData) {
  "use server";
  const id = Number(formData.get("id"));
  const result = await deleteCategory(id);
  if (result.error) {
    redirect(`/admin/categories?error=${encodeURIComponent(result.error)}`);
  }
  redirect("/admin/categories");
}

interface Props {
  searchParams: Promise<{ page?: string; error?: string }>;
}

export default async function AdminCategoriesPage({ searchParams }: Props) {
  const { page, error } = await searchParams;
  const isAdmin = await isAdminAuthenticated();
  if (!isAdmin) redirect("/admin/login");

  const currentPage = Math.max(1, Number(page ?? 1));
  const limit = 50;
  const offset = (currentPage - 1) * limit;

  const allRoots = await db.select().from(categoriesTable).where(isNull(categoriesTable.parentId)).orderBy(categoriesTable.sortOrder, categoriesTable.title);
  const total = allRoots.length;
  const roots = allRoots.slice(offset, offset + limit);

  const articleCounts = await db.select({ categoryId: articlesTable.categoryId, cnt: count() })
    .from(articlesTable)
    .groupBy(articlesTable.categoryId);
  const countMap = new Map(articleCounts.map((r) => [r.categoryId, r.cnt]));

  const childCounts = await db.select({ parentId: categoriesTable.parentId, cnt: count() })
    .from(categoriesTable)
    .where(eq(categoriesTable.level, 2))
    .groupBy(categoriesTable.parentId);
  const childMap = new Map(childCounts.map((r) => [r.parentId, r.cnt]));

  const totalPages = Math.ceil(total / limit);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Link href="/admin" className="text-muted-foreground hover:text-primary">
            <ChevronLeft className="w-4 h-4 rotate-180" />
          </Link>
          <h1 className="text-2xl font-bold">إدارة التصنيفات</h1>
          <span className="text-sm text-muted-foreground">({total.toLocaleString("ar")} تصنيف رئيسي)</span>
        </div>
        <Link
          href="/admin/categories/new"
          className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:opacity-90 transition-opacity"
        >
          <Plus className="w-4 h-4" />
          تصنيف جديد
        </Link>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-destructive/10 border border-destructive/30 rounded-lg text-destructive text-sm">
          {decodeURIComponent(error)}
        </div>
      )}

      <div className="border border-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted">
            <tr>
              <th className="text-right px-4 py-3 font-medium text-muted-foreground">اسم التصنيف</th>
              <th className="text-center px-4 py-3 font-medium text-muted-foreground w-32">الفتاوى المباشرة</th>
              <th className="text-center px-4 py-3 font-medium text-muted-foreground w-32">التصنيفات الفرعية</th>
              <th className="text-center px-4 py-3 font-medium text-muted-foreground w-24">تعديل</th>
              <th className="text-center px-4 py-3 font-medium text-muted-foreground w-24">حذف</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {roots.map((cat) => {
              const artCount = countMap.get(cat.id) ?? 0;
              const childCount = childMap.get(cat.id) ?? 0;
              const canDelete = artCount === 0 && childCount === 0;
              return (
                <tr key={cat.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3">
                    <Link href={`/categories/${cat.slug}`} target="_blank" className="text-foreground hover:text-primary font-medium">
                      {cat.title}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-center text-muted-foreground">{Number(artCount).toLocaleString("ar-SA")}</td>
                  <td className="px-4 py-3 text-center text-muted-foreground">{Number(childCount).toLocaleString("ar-SA")}</td>
                  <td className="px-4 py-3 text-center">
                    <Link
                      href={`/admin/categories/${cat.id}`}
                      className="text-muted-foreground hover:text-primary transition-colors"
                      title="تعديل"
                    >
                      <Pencil className="w-4 h-4 mx-auto" />
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-center">
                    {canDelete ? (
                      <form action={handleDelete}>
                        <input type="hidden" name="id" value={cat.id} />
                        <button
                          type="submit"
                          className="text-muted-foreground hover:text-destructive transition-colors"
                          title="حذف"
                        >
                          <Trash2 className="w-4 h-4 mx-auto" />
                        </button>
                      </form>
                    ) : (
                      <span className="text-muted-foreground/40 text-xs" title="لا يمكن الحذف">—</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex gap-2 justify-center mt-6">
          {currentPage > 1 && (
            <Link href={`/admin/categories?page=${currentPage - 1}`} className="px-3 py-2 border border-border rounded-lg text-sm hover:bg-muted">
              السابق
            </Link>
          )}
          <span className="px-3 py-2 text-sm text-muted-foreground">{currentPage} / {totalPages}</span>
          {currentPage < totalPages && (
            <Link href={`/admin/categories?page=${currentPage + 1}`} className="px-3 py-2 border border-border rounded-lg text-sm hover:bg-muted">
              التالي
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
