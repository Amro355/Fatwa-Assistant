"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  submitReport,
  toggleArticleDisabled,
  toggleArticlePublished,
  markReportReviewed,
  getArticlesByIds,
} from "./queries";
import { isAdminAuthenticated } from "./auth";
import { db, articlesTable, categoriesTable, settingsTable, eq, sql } from "./db";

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
