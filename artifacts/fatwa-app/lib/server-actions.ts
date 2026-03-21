"use server";

import { revalidatePath } from "next/cache";
import { submitReport, toggleArticleDisabled, toggleArticlePublished, markReportReviewed, getArticlesByIds } from "./queries";
import { isAdminAuthenticated } from "./auth";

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
