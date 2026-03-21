import { db, articlesTable, categoriesTable, researchDocumentsTable, settingsTable, eq, ilike, and, desc, asc, sql, count, isNull } from "./db";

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

export async function getArticles({ categoryId, search, limit = 20, offset = 0 }: { categoryId?: number; search?: string; limit?: number; offset?: number } = {}) {
  const conditions = [];
  if (categoryId !== undefined) conditions.push(eq(articlesTable.categoryId, categoryId));
  if (search) conditions.push(ilike(articlesTable.question, `%${search}%`));

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const [articles, total] = await Promise.all([
    db.select().from(articlesTable).where(whereClause).orderBy(desc(articlesTable.id)).limit(limit).offset(offset),
    db.select({ count: count() }).from(articlesTable).where(whereClause),
  ]);

  return { articles, total: total[0]?.count ?? 0 };
}

export async function getArticleBySlug(slug: string) {
  const results = await db.select().from(articlesTable).where(eq(articlesTable.slug, slug)).limit(1);
  return results[0] ?? null;
}

export async function getArticleById(id: number) {
  const results = await db.select().from(articlesTable).where(eq(articlesTable.id, id)).limit(1);
  return results[0] ?? null;
}

export async function searchArticles(query: string, limit = 20, offset = 0) {
  const conditions = [
    ilike(articlesTable.question, `%${query}%`),
  ];

  const [articles, total] = await Promise.all([
    db.select().from(articlesTable).where(and(...conditions)).orderBy(desc(articlesTable.id)).limit(limit).offset(offset),
    db.select({ count: count() }).from(articlesTable).where(and(...conditions)),
  ]);

  return { articles, total: total[0]?.count ?? 0 };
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
  const [articleCount, categoryCount, researchCount] = await Promise.all([
    db.select({ count: count() }).from(articlesTable),
    db.select({ count: count() }).from(categoriesTable),
    db.select({ count: count() }).from(researchDocumentsTable),
  ]);
  return {
    articles: articleCount[0]?.count ?? 0,
    categories: categoryCount[0]?.count ?? 0,
    research: researchCount[0]?.count ?? 0,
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
