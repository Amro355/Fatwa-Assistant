"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import path from "path";
import {
  submitReport,
  toggleArticleDisabled,
  toggleArticlePublished,
  markReportReviewed,
  getArticlesByIds,
} from "./queries";
import { isAdminAuthenticated } from "./auth";
import { db, articlesTable, categoriesTable, researchDocumentsTable, booksTable, settingsTable, eq, sql, count } from "./db";

function slugify(text: string, maxLen = 40): string {
  return text
    .replace(/[\u0610-\u061A\u064B-\u065F]/g, "")
    .replace(/[^\u0621-\u063A\u0641-\u064A\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, maxLen)
    .replace(/-$/, "");
}

export async function submitReportAction(articleId: number, reason: string): Promise<{ success: boolean; error?: string }> {
  if (!articleId || !reason?.trim()) {
    return { success: false, error: "بيانات غير صحيحة" };
  }
  try {
    await submitReport(articleId, reason.trim());
    return { success: true };
  } catch {
    return { success: false, error: "حدث خطأ أثناء إرسال البلاغ" };
  }
}

export async function toggleArticleAction(id: number, field: "published" | "disabled", value: boolean): Promise<{ success: boolean; error?: string }> {
  const isAdmin = await isAdminAuthenticated();
  if (!isAdmin) return { success: false, error: "غير مصرح" };

  try {
    if (field === "disabled") {
      await toggleArticleDisabled(id, value);
    } else {
      await toggleArticlePublished(id, value);
    }
    revalidatePath("/admin/articles");
    revalidatePath("/fatwas");
    return { success: true };
  } catch {
    return { success: false, error: "حدث خطأ" };
  }
}

export async function markReportReviewedAction(reportId: number): Promise<{ success: boolean; error?: string }> {
  const isAdmin = await isAdminAuthenticated();
  if (!isAdmin) return { success: false, error: "غير مصرح" };

  try {
    await markReportReviewed(reportId);
    revalidatePath("/admin/reports");
    return { success: true };
  } catch {
    return { success: false, error: "حدث خطأ" };
  }
}

export async function getFavoriteArticles(ids: number[]): Promise<{ id: number; question: string; slug: string }[]> {
  if (!ids || ids.length === 0) return [];
  const cleaned = ids.filter((n) => Number.isInteger(n) && n > 0).slice(0, 100);
  if (cleaned.length === 0) return [];
  const articles = await getArticlesByIds(cleaned);
  return articles.map((a) => ({ id: a.id, question: a.question, slug: a.slug }));
}

export async function saveSettingsAction(formData: FormData): Promise<{ success: boolean; error?: string }> {
  const isAdmin = await isAdminAuthenticated();
  if (!isAdmin) return { success: false, error: "غير مصرح" };

  const keys = ["site_name", "description", "disclaimer", "contact_email", "contact_phone", "contact_website", "social_facebook", "social_twitter"];
  try {
    for (const key of keys) {
      const value = (formData.get(key) as string) ?? "";
      await db
        .insert(settingsTable)
        .values({ key, value })
        .onConflictDoUpdate({ target: settingsTable.key, set: { value } });
    }
    revalidatePath("/");
    revalidatePath("/admin/settings");
    return { success: true };
  } catch {
    return { success: false, error: "حدث خطأ أثناء الحفظ" };
  }
}

export async function createArticleAction(formData: FormData): Promise<{ success: boolean; error?: string; id?: number }> {
  const isAdmin = await isAdminAuthenticated();
  if (!isAdmin) return { success: false, error: "غير مصرح" };

  const question = (formData.get("question") as string)?.trim();
  const answer = (formData.get("answer") as string)?.trim();
  const sources = (formData.get("sources") as string)?.trim() || null;
  const categoryIdRaw = formData.get("categoryId");
  const categoryId = categoryIdRaw ? Number(categoryIdRaw) : null;
  const isPublished = formData.get("isPublished") === "true";

  if (!question || !answer) {
    return { success: false, error: "السؤال والإجابة مطلوبان" };
  }

  try {
    const [{ maxId }] = await db.select({ maxId: sql<number>`coalesce(max(id), 0)` }).from(articlesTable);
    const newId = (maxId ?? 0) + 1;
    const prefix = slugify(question, 40);
    const slug = prefix ? `${newId}-${prefix}` : `fatwa-${newId}`;

    await db.insert(articlesTable).values({
      id: newId,
      question,
      answer,
      sources,
      categoryId,
      slug,
      isPublished,
      isDisabled: false,
    });

    revalidatePath("/admin/articles");
    revalidatePath("/fatwas");
    return { success: true, id: newId };
  } catch {
    return { success: false, error: "حدث خطأ أثناء الحفظ" };
  }
}

export async function updateArticleAction(id: number, formData: FormData): Promise<{ success: boolean; error?: string }> {
  const isAdmin = await isAdminAuthenticated();
  if (!isAdmin) return { success: false, error: "غير مصرح" };

  const question = (formData.get("question") as string)?.trim();
  const answer = (formData.get("answer") as string)?.trim();
  const sources = (formData.get("sources") as string)?.trim() || null;
  const categoryIdRaw = formData.get("categoryId");
  const categoryId = categoryIdRaw ? Number(categoryIdRaw) : null;
  const isPublished = formData.get("isPublished") === "true";
  const isDisabled = formData.get("isDisabled") === "true";

  if (!question || !answer) {
    return { success: false, error: "السؤال والإجابة مطلوبان" };
  }

  try {
    await db.update(articlesTable)
      .set({ question, answer, sources, categoryId, isPublished, isDisabled, updatedAt: new Date() })
      .where(eq(articlesTable.id, id));

    revalidatePath("/admin/articles");
    revalidatePath(`/fatwas/fatwa-${id}`);
    revalidatePath("/fatwas");
    return { success: true };
  } catch {
    return { success: false, error: "حدث خطأ أثناء الحفظ" };
  }
}

export async function deleteArticleAction(id: number): Promise<{ success: boolean; error?: string }> {
  const isAdmin = await isAdminAuthenticated();
  if (!isAdmin) return { success: false, error: "غير مصرح" };

  try {
    await db.delete(articlesTable).where(eq(articlesTable.id, id));
    revalidatePath("/admin/articles");
    return { success: true };
  } catch {
    return { success: false, error: "حدث خطأ أثناء الحذف" };
  }
}

export async function createCategoryAction(formData: FormData): Promise<{ success: boolean; error?: string; id?: number }> {
  const isAdmin = await isAdminAuthenticated();
  if (!isAdmin) return { success: false, error: "غير مصرح" };

  const title = (formData.get("title") as string)?.trim();
  const parentIdRaw = formData.get("parentId");
  const parentId = parentIdRaw ? Number(parentIdRaw) : null;
  const level = parentId ? 2 : 1;

  if (!title) return { success: false, error: "اسم التصنيف مطلوب" };

  try {
    const [{ maxId }] = await db.select({ maxId: sql<number>`coalesce(max(id), 0)` }).from(categoriesTable);
    const newId = (maxId ?? 0) + 1;
    const prefix = slugify(title, 40);
    const slug = prefix ? `${newId}-${prefix}` : `cat-${newId}`;

    await db.insert(categoriesTable).values({
      id: newId,
      title,
      parentId,
      level,
      sortOrder: 0,
      slug,
    });

    revalidatePath("/admin/categories");
    revalidatePath("/categories");
    return { success: true, id: newId };
  } catch {
    return { success: false, error: "حدث خطأ أثناء الحفظ" };
  }
}

export async function updateCategoryAction(id: number, formData: FormData): Promise<{ success: boolean; error?: string }> {
  const isAdmin = await isAdminAuthenticated();
  if (!isAdmin) return { success: false, error: "غير مصرح" };

  const title = (formData.get("title") as string)?.trim();
  if (!title) return { success: false, error: "اسم التصنيف مطلوب" };

  try {
    await db.update(categoriesTable).set({ title }).where(eq(categoriesTable.id, id));
    revalidatePath("/admin/categories");
    revalidatePath("/categories");
    return { success: true };
  } catch {
    return { success: false, error: "حدث خطأ أثناء الحفظ" };
  }
}

async function readGzip(filePath: string): Promise<string> {
  const { createGunzip } = await import("zlib");
  const { createReadStream } = await import("fs");
  return new Promise<string>((resolve, reject) => {
    const chunks: Buffer[] = [];
    createReadStream(filePath)
      .pipe(createGunzip())
      .on("data", (c: Buffer) => chunks.push(c))
      .on("end", () => resolve(Buffer.concat(chunks).toString("utf8")))
      .on("error", reject);
  });
}

export async function seedDatabaseAction(): Promise<{ success: boolean; message: string }> {
  const isAdmin = await isAdminAuthenticated();
  if (!isAdmin) return { success: false, message: "غير مصرح" };

  const [countResult] = await db.select({ c: count() }).from(articlesTable);
  if ((countResult?.c ?? 0) > 0) {
    return { success: true, message: `قاعدة البيانات تحتوي بالفعل على ${Number(countResult?.c).toLocaleString("ar-SA")} فتوى` };
  }

  const { Pool } = await import("pg");
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const seedDir = path.join(process.cwd(), "seed");

  const files: Array<{ file: string; label: string; table: string }> = [
    { file: "settings.sql.gz", label: "الإعدادات", table: "settings" },
    { file: "categories.sql.gz", label: "التصنيفات", table: "categories" },
    { file: "research.sql.gz", label: "الأبحاث", table: "research_documents" },
    { file: "articles.sql.gz", label: "الفتاوى", table: "articles" },
  ];

  const lines: string[] = [];

  try {
    for (const { file, label, table } of files) {
      const filePath = path.join(seedDir, file);
      const sqlContent = await readGzip(filePath);
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        await client.query(sqlContent);
        await client.query("COMMIT");
        const { rows } = await client.query(`SELECT COUNT(*) as c FROM ${table}`);
        lines.push(`تم استيراد ${label}: ${Number(rows[0].c).toLocaleString("ar-SA")} سجل`);
      } catch (e) {
        await client.query("ROLLBACK");
        throw e;
      } finally {
        client.release();
      }
    }
    await pool.end();
    revalidatePath("/");
    revalidatePath("/admin");
    return { success: true, message: lines.join("\n") };
  } catch (e: unknown) {
    await pool.end().catch(() => {});
    const msg = e instanceof Error ? e.message : String(e);
    return { success: false, message: `خطأ: ${msg}` };
  }
}

export async function fixSlugsAction(): Promise<{ success: boolean; message: string }> {
  if (!(await isAdminAuthenticated())) return { success: false, message: "غير مصرح" };
  try {
    const [a, c, r] = await Promise.all([
      db.execute(sql`UPDATE articles SET slug = 'fatwa-' || id WHERE slug !~ '^fatwa-[0-9]+'`),
      db.execute(sql`UPDATE categories SET slug = 'cat-' || id WHERE slug !~ '^cat-[0-9]+'`),
      db.execute(sql`UPDATE research_documents SET slug = 'research-' || id WHERE slug !~ '^research-[0-9]+'`),
    ]);
    revalidatePath("/", "layout");
    return {
      success: true,
      message: `تم إصلاح السلاغات: ${(a as { rowCount?: number }).rowCount ?? 0} فتوى، ${(c as { rowCount?: number }).rowCount ?? 0} تصنيف، ${(r as { rowCount?: number }).rowCount ?? 0} بحث`,
    };
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    return { success: false, message: `خطأ: ${msg}` };
  }
}

export async function clearAllDataAction(confirm: string): Promise<{ success: boolean; message: string }> {
  const isAdmin = await isAdminAuthenticated();
  if (!isAdmin) return { success: false, message: "غير مصرح" };
  if (confirm !== "امسح كل البيانات") return { success: false, message: "كلمة التأكيد غير صحيحة" };

  try {
    await db.delete(articlesTable);
    await db.delete(categoriesTable);
    await db.delete(researchDocumentsTable);
    revalidatePath("/", "layout");
    return { success: true, message: "تم مسح جميع البيانات بنجاح. يمكنك الآن استيراد ملف جديد." };
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    return { success: false, message: `خطأ: ${msg}` };
  }
}

// ─── Books CRUD ───────────────────────────────────────────────────────────────

export async function createBookAction(
  formData: FormData
): Promise<{ success: boolean; error?: string }> {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) return { success: false, error: "غير مصرح" };

  const title = (formData.get("title") as string)?.trim();
  const author = (formData.get("author") as string)?.trim() || null;
  const description = (formData.get("description") as string)?.trim() || null;
  const coverUrl = (formData.get("coverUrl") as string)?.trim() || null;
  const externalUrl = (formData.get("externalUrl") as string)?.trim() || null;

  if (!title) return { success: false, error: "عنوان الكتاب مطلوب" };

  try {
    const slug = slugify(title) || `book-${Date.now()}`;
    await db.insert(booksTable).values({ title, author, description, coverUrl, externalUrl, slug });
    revalidatePath("/books");
    revalidatePath("/admin/books");
    return { success: true };
  } catch (e) {
    return { success: false, error: String(e) };
  }
}

export async function updateBookAction(
  id: number,
  formData: FormData
): Promise<{ success: boolean; error?: string }> {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) return { success: false, error: "غير مصرح" };

  const title = (formData.get("title") as string)?.trim();
  const author = (formData.get("author") as string)?.trim() || null;
  const description = (formData.get("description") as string)?.trim() || null;
  const coverUrl = (formData.get("coverUrl") as string)?.trim() || null;
  const externalUrl = (formData.get("externalUrl") as string)?.trim() || null;

  if (!title) return { success: false, error: "عنوان الكتاب مطلوب" };

  try {
    await db.update(booksTable).set({ title, author, description, coverUrl, externalUrl }).where(eq(booksTable.id, id));
    revalidatePath("/books");
    revalidatePath("/admin/books");
    return { success: true };
  } catch (e) {
    return { success: false, error: String(e) };
  }
}

export async function deleteBookAction(
  id: number
): Promise<{ success: boolean; error?: string }> {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) return { success: false, error: "غير مصرح" };

  try {
    await db.delete(booksTable).where(eq(booksTable.id, id));
    revalidatePath("/books");
    revalidatePath("/admin/books");
    return { success: true };
  } catch (e) {
    return { success: false, error: String(e) };
  }
}

// ─── Research Documents CRUD ───────────────────────────────────────────────

export async function createResearchAction(
  formData: FormData
): Promise<{ success: boolean; id?: number; error?: string }> {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) return { success: false, error: "غير مصرح" };

  const title = (formData.get("title") as string)?.trim();
  const content = (formData.get("content") as string)?.trim();
  const sources = (formData.get("sources") as string)?.trim() || null;

  if (!title || !content) return { success: false, error: "العنوان والمحتوى مطلوبان" };

  try {
    const maxIdResult = await db.execute(sql`SELECT COALESCE(MAX(id), 0) + 1 AS next_id FROM research_documents`);
    const rows = (maxIdResult as unknown as { rows: Array<Record<string, unknown>> }).rows;
    const nextId = Number(rows?.[0]?.next_id ?? 1);
    const slug = `research-${nextId}`;

    await db.insert(researchDocumentsTable).values({ id: nextId, title, content, sources, slug });
    revalidatePath("/research");
    revalidatePath("/admin/research");
    return { success: true, id: nextId };
  } catch (e) {
    return { success: false, error: String(e) };
  }
}

export async function updateResearchAction(
  id: number,
  formData: FormData
): Promise<{ success: boolean; error?: string }> {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) return { success: false, error: "غير مصرح" };

  const title = (formData.get("title") as string)?.trim();
  const content = (formData.get("content") as string)?.trim();
  const sources = (formData.get("sources") as string)?.trim() || null;

  if (!title || !content) return { success: false, error: "العنوان والمحتوى مطلوبان" };

  try {
    await db.update(researchDocumentsTable).set({ title, content, sources }).where(eq(researchDocumentsTable.id, id));
    revalidatePath("/research");
    revalidatePath("/admin/research");
    return { success: true };
  } catch (e) {
    return { success: false, error: String(e) };
  }
}

export async function deleteResearchAction(
  id: number
): Promise<{ success: boolean; error?: string }> {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) return { success: false, error: "غير مصرح" };

  try {
    await db.delete(researchDocumentsTable).where(eq(researchDocumentsTable.id, id));
    revalidatePath("/research");
    revalidatePath("/admin/research");
    return { success: true };
  } catch (e) {
    return { success: false, error: String(e) };
  }
}

export async function hasNonStandardSlugs(): Promise<boolean> {
  try {
    const result = await db.execute(
      sql`SELECT EXISTS(SELECT 1 FROM articles WHERE slug !~ '^fatwa-[0-9]+$') as has_bad`
    );
    const row = (result as unknown as { rows: Array<Record<string, unknown>> }).rows?.[0];
    return row?.has_bad === true;
  } catch {
    return false;
  }
}
