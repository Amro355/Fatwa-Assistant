import { db, articlesTable, categoriesTable, researchDocumentsTable, booksTable, settingsTable, reportsTable } from "./db";
import { eq, ilike, and, or, desc, asc, sql, count, isNull, inArray } from "drizzle-orm";

const publicArticleCondition = and(
  eq(articlesTable.isPublished, true),
  eq(articlesTable.isDisabled, false),
);

export async function getCategories(parentId?: number | null) {
  if (parentId === null) {
    return db.select().from(categoriesTable).where(isNull(categoriesTable.parentId)).orderBy(asc(categoriesTable.sortOrder), asc(categoriesTable.title));
  }
  if (parentId !== undefined) {
    return db.select().from(categoriesTable).where(eq(categoriesTable.parentId, parentId)).orderBy(asc(categoriesTable.sortOrder), asc(categoriesTable.title));
  }
  return db.select().from(categoriesTable).orderBy(asc(categoriesTable.level), asc(categoriesTable.sortOrder));
}

export async function getCategoryBySlug(slug: string) {
  const results = await db.select().from(categoriesTable).where(eq(categoriesTable.slug, slug)).limit(1);
  return results[0] ?? null;
}

export async function getCategoryById(id: number) {
  const results = await db.select().from(categoriesTable).where(eq(categoriesTable.id, id)).limit(1);
  return results[0] ?? null;
}

export async function getArticles({ categoryId, limit = 20, offset = 0 }: { categoryId?: number; limit?: number; offset?: number } = {}) {
  const whereClause = categoryId !== undefined
    ? and(publicArticleCondition, eq(articlesTable.categoryId, categoryId))
    : publicArticleCondition;

  const [articles, total] = await Promise.all([
    db.select().from(articlesTable).where(whereClause).orderBy(desc(articlesTable.id)).limit(limit).offset(offset),
    db.select({ count: count() }).from(articlesTable).where(whereClause),
  ]);

  return { articles, total: total[0]?.count ?? 0 };
}

export async function getArticleBySlug(slug: string) {
  const results = await db.select().from(articlesTable)
    .where(and(eq(articlesTable.slug, slug), publicArticleCondition))
    .limit(1);
  return results[0] ?? null;
}

export async function getArticleById(id: number) {
  const results = await db.select().from(articlesTable)
    .where(and(eq(articlesTable.id, id), publicArticleCondition))
    .limit(1);
  return results[0] ?? null;
}

export async function searchArticles(query: string, limit = 20, offset = 0) {
  const trimmed = query.trim();
  if (!trimmed) return { articles: [], total: 0 };

  const words = trimmed.split(/\s+/).filter(Boolean);
  const sanitizedWords = words
    .map((w) => w.replace(/[!*:&|()'"\\]/g, "").trim())
    .filter((w) => w.length > 0);

  const ilikeCondition = ilike(articlesTable.question, `%${trimmed}%`);

  let whereCondition;
  if (sanitizedWords.length > 0) {
    const tsQueryStr = sanitizedWords.map((w) => w + ":*").join(" & ");
    const ftsCondition = sql`to_tsvector('simple', coalesce(${articlesTable.question}, '') || ' ' || coalesce(${articlesTable.answer}, '')) @@ to_tsquery('simple', ${tsQueryStr})`;
    whereCondition = and(publicArticleCondition, or(ftsCondition, ilikeCondition));
  } else {
    whereCondition = and(publicArticleCondition, ilikeCondition);
  }

  const [articles, total] = await Promise.all([
    db.select().from(articlesTable).where(whereCondition).orderBy(desc(articlesTable.id)).limit(limit).offset(offset),
    db.select({ count: count() }).from(articlesTable).where(whereCondition),
  ]);

  return { articles, total: total[0]?.count ?? 0 };
}

export type SearchScope = "all" | "title" | "question" | "answer" | "category" | "sources";

export async function searchArticlesScoped(
  query: string,
  scope: SearchScope = "all",
  limit = 20,
  offset = 0,
) {
  const trimmed = query.trim();
  if (!trimmed) return { articles: [], total: 0 };

  const pattern = `%${trimmed}%`;

  let fieldCondition;

  if (scope === "title" || scope === "question") {
    // The question field serves as both title and question in this schema
    fieldCondition = ilike(articlesTable.question, pattern);
  } else if (scope === "answer") {
    fieldCondition = ilike(articlesTable.answer, pattern);
  } else if (scope === "sources") {
    fieldCondition = sql`coalesce(${articlesTable.sources}, '') ILIKE ${pattern}`;
  } else if (scope === "category") {
    // Articles whose category name matches the query
    fieldCondition = sql`${articlesTable.categoryId} IN (
      SELECT id FROM categories WHERE title ILIKE ${pattern}
    )`;
  } else {
    // "all" — FTS + ILIKE across question, answer, sources, and category names
    const words = trimmed.split(/\s+/).filter(Boolean);
    const sanitized = words
      .map((w) => w.replace(/[!*:&|()'"\\]/g, "").trim())
      .filter((w) => w.length > 0);

    const ilikeOr = or(
      ilike(articlesTable.question, pattern),
      ilike(articlesTable.answer, pattern),
      sql`coalesce(${articlesTable.sources}, '') ILIKE ${pattern}`,
      sql`${articlesTable.categoryId} IN (SELECT id FROM categories WHERE title ILIKE ${pattern})`,
    );

    if (sanitized.length > 0) {
      const tsQueryStr = sanitized.map((w) => w + ":*").join(" & ");
      const ftsCondition = sql`to_tsvector('simple', coalesce(${articlesTable.question}, '') || ' ' || coalesce(${articlesTable.answer}, '')) @@ to_tsquery('simple', ${tsQueryStr})`;
      fieldCondition = or(ftsCondition, ilikeOr);
    } else {
      fieldCondition = ilikeOr;
    }
  }

  const whereCondition = and(publicArticleCondition, fieldCondition);

  const [articles, total] = await Promise.all([
    db.select().from(articlesTable)
      .where(whereCondition)
      .orderBy(desc(articlesTable.id))
      .limit(limit)
      .offset(offset),
    db.select({ count: count() }).from(articlesTable).where(whereCondition),
  ]);

  return { articles, total: total[0]?.count ?? 0 };
}

export async function getArticlesByIds(ids: number[]) {
  if (ids.length === 0) return [];
  return db.select().from(articlesTable).where(
    and(publicArticleCondition, inArray(articlesTable.id, ids))
  );
}

export async function getResearchDocuments() {
  return db.select().from(researchDocumentsTable).orderBy(asc(researchDocumentsTable.title));
}

export async function getResearchDocumentBySlug(slug: string) {
  const results = await db.select().from(researchDocumentsTable).where(eq(researchDocumentsTable.slug, slug)).limit(1);
  return results[0] ?? null;
}

export async function getSettings() {
  const rows = await db.select().from(settingsTable);
  return Object.fromEntries(rows.map((r) => [r.key, r.value ?? ""]));
}

export async function getSetting(key: string) {
  const results = await db.select().from(settingsTable).where(eq(settingsTable.key, key)).limit(1);
  return results[0]?.value ?? null;
}

export async function getStats() {
  const [articleCount, categoryCount, researchCount, reportCount] = await Promise.all([
    db.select({ count: count() }).from(articlesTable).where(publicArticleCondition),
    db.select({ count: count() }).from(categoriesTable),
    db.select({ count: count() }).from(researchDocumentsTable),
    db.select({ count: count() }).from(reportsTable),
  ]);
  return {
    articles: articleCount[0]?.count ?? 0,
    categories: categoryCount[0]?.count ?? 0,
    research: researchCount[0]?.count ?? 0,
    reports: reportCount[0]?.count ?? 0,
  };
}

export async function getCategoryBreadcrumb(categoryId: number): Promise<{ id: number; title: string; slug: string }[]> {
  const path: { id: number; title: string; slug: string }[] = [];
  let current = await getCategoryById(categoryId);
  while (current) {
    path.unshift({ id: current.id, title: current.title, slug: current.slug });
    if (current.parentId) {
      current = await getCategoryById(current.parentId);
    } else {
      break;
    }
  }
  return path;
}

export async function submitReport(articleId: number, reason: string) {
  await db.insert(reportsTable).values({ articleId, reason });
}

export async function getReports(limit = 50, offset = 0) {
  const [reports, total] = await Promise.all([
    db.select({
      id: reportsTable.id,
      articleId: reportsTable.articleId,
      reason: reportsTable.reason,
      isReviewed: reportsTable.isReviewed,
      createdAt: reportsTable.createdAt,
      question: articlesTable.question,
      slug: articlesTable.slug,
    })
      .from(reportsTable)
      .leftJoin(articlesTable, eq(reportsTable.articleId, articlesTable.id))
      .orderBy(desc(reportsTable.createdAt))
      .limit(limit)
      .offset(offset),
    db.select({ count: count() }).from(reportsTable),
  ]);
  return { reports, total: total[0]?.count ?? 0 };
}

export async function markReportReviewed(reportId: number) {
  await db.update(reportsTable).set({ isReviewed: true }).where(eq(reportsTable.id, reportId));
}

export async function getAllArticlesAdmin(limit = 50, offset = 0, search?: string) {
  const whereClause = search ? ilike(articlesTable.question, `%${search}%`) : undefined;
  const [articles, total] = await Promise.all([
    db.select().from(articlesTable).where(whereClause).orderBy(desc(articlesTable.id)).limit(limit).offset(offset),
    db.select({ count: count() }).from(articlesTable).where(whereClause),
  ]);
  return { articles, total: total[0]?.count ?? 0 };
}

export async function toggleArticleDisabled(id: number, disabled: boolean) {
  await db.update(articlesTable).set({ isDisabled: disabled, updatedAt: new Date() }).where(eq(articlesTable.id, id));
}

export async function toggleArticlePublished(id: number, published: boolean) {
  await db.update(articlesTable).set({ isPublished: published, updatedAt: new Date() }).where(eq(articlesTable.id, id));
}

// ─── Books ────────────────────────────────────────────────────────────────────

export async function getBooks() {
  return db.select().from(booksTable).orderBy(desc(booksTable.createdAt));
}

export async function getBookBySlug(slug: string) {
  const results = await db.select().from(booksTable).where(eq(booksTable.slug, slug)).limit(1);
  return results[0] ?? null;
}

export async function getBookById(id: number) {
  const results = await db.select().from(booksTable).where(eq(booksTable.id, id)).limit(1);
  return results[0] ?? null;
}
