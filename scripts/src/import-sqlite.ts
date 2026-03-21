import Database from "better-sqlite3";
import { db } from "@workspace/db";
import {
  categoriesTable,
  articlesTable,
  researchDocumentsTable,
  settingsTable,
} from "@workspace/db";
import { sql } from "drizzle-orm";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.resolve(__dirname, "../../attached_assets/التعديل_مع_الكلام_1774113870569.db");

interface TermRow {
  id: number;
  title: string | null;
  parent: number;
  list: number;
}

interface ArticleRow {
  id: number;
  title: string | null;
  content: string | null;
  tid: number;
  footer: string | null;
}

interface ResearchRow {
  id: number;
  title: string | null;
  descrption: string | null;
  footer: string | null;
}

function slugifyText(text: string, maxLen = 40): string {
  return text
    .replace(/[\u0610-\u061A\u064B-\u065F]/g, "")
    .replace(/[^\u0621-\u063A\u0641-\u064A\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, maxLen)
    .replace(/-$/, "");
}

function makeSlug(prefix: string, id: number, title?: string | null): string {
  if (title) {
    const part = slugifyText(title);
    if (part) return `${id}-${part}`;
  }
  return `${prefix}-${id}`;
}

function computeLevel(id: number, parentMap: Map<number, number>): number {
  const parent = parentMap.get(id);
  if (parent === undefined || parent === 0) return 1;
  const grandParent = parentMap.get(parent);
  if (grandParent === undefined || grandParent === 0) return 2;
  return 3;
}

async function main() {
  console.log("Opening SQLite database:", DB_PATH);
  const sqlite = new Database(DB_PATH, { readonly: true });

  const errors: string[] = [];
  let catInserted = 0;
  let catSkipped = 0;
  let artInserted = 0;
  let artSkipped = 0;
  let resInserted = 0;
  let resSkipped = 0;

  // ─── 1. Import categories from term ───────────────────────────────────────
  console.log("\n[1/4] Importing categories from term table...");

  const terms = sqlite.prepare("SELECT * FROM term ORDER BY id").all() as TermRow[];
  const parentMap = new Map<number, number>();
  for (const t of terms) parentMap.set(t.id, t.parent);

  const existingCatIds = new Set(
    (await db.select({ id: categoriesTable.id }).from(categoriesTable)).map((r) => r.id)
  );

  const catsToInsert = [];
  for (const term of terms) {
    if (!term.title || term.title.trim() === "") {
      console.log(`  SKIP category id=${term.id}: NULL or empty title`);
      catSkipped++;
      continue;
    }
    if (existingCatIds.has(term.id)) {
      catSkipped++;
      continue;
    }
    const level = computeLevel(term.id, parentMap);
    catsToInsert.push({
      id: term.id,
      title: term.title.trim(),
      parentId: term.parent === 0 ? null : term.parent,
      level,
      sortOrder: term.list ?? 0,
      slug: makeSlug("cat", term.id, term.title),
    });
  }

  // Insert in batches of 100, parents before children (level 1 → 2 → 3)
  const sortedCats = catsToInsert.sort((a, b) => a.level - b.level);
  for (let i = 0; i < sortedCats.length; i += 100) {
    const batch = sortedCats.slice(i, i + 100);
    try {
      await db.insert(categoriesTable).values(batch);
      catInserted += batch.length;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      for (const cat of batch) {
        try {
          await db.insert(categoriesTable).values([cat]);
          catInserted++;
        } catch (e: unknown) {
          errors.push(`category id=${cat.id}: ${e instanceof Error ? e.message : String(e)}`);
        }
      }
    }
  }

  console.log(`  ✓ ${catInserted} categories inserted, ${catSkipped} skipped`);

  // ─── 2. Import articles from article ──────────────────────────────────────
  console.log("\n[2/4] Importing articles from article table...");

  const articles = sqlite.prepare("SELECT * FROM article ORDER BY id").all() as ArticleRow[];
  const existingArtIds = new Set(
    (await db.select({ id: articlesTable.id }).from(articlesTable)).map((r) => r.id)
  );

  // Get valid category IDs (after import)
  const validCatIds = new Set(
    (await db.select({ id: categoriesTable.id }).from(categoriesTable)).map((r) => r.id)
  );

  const artsToInsert = [];
  for (const art of articles) {
    if (existingArtIds.has(art.id)) {
      artSkipped++;
      continue;
    }
    if (!art.title && !art.content) {
      errors.push(`article id=${art.id}: both title and content are NULL, skipping`);
      artSkipped++;
      continue;
    }
    const catId = art.tid && validCatIds.has(art.tid) ? art.tid : null;
    artsToInsert.push({
      id: art.id,
      question: (art.title ?? "").trim() || `فتوى رقم ${art.id}`,
      answer: (art.content ?? "").trim() || "",
      categoryId: catId,
      sources: art.footer ? String(art.footer).trim() || null : null,
      slug: makeSlug("fatwa", art.id, art.title),
      isPublished: true,
      isDisabled: false,
    });
  }

  for (let i = 0; i < artsToInsert.length; i += 50) {
    const batch = artsToInsert.slice(i, i + 50);
    try {
      await db.insert(articlesTable).values(batch);
      artInserted += batch.length;
      if (i % 500 === 0) process.stdout.write(`  ... ${artInserted} articles inserted\r`);
    } catch (err: unknown) {
      for (const art of batch) {
        try {
          await db.insert(articlesTable).values([art]);
          artInserted++;
        } catch (e: unknown) {
          errors.push(`article id=${art.id}: ${e instanceof Error ? e.message : String(e)}`);
        }
      }
    }
  }

  console.log(`\n  ✓ ${artInserted} articles inserted, ${artSkipped} skipped`);

  // ─── 3. Import research documents ─────────────────────────────────────────
  console.log("\n[3/4] Importing research documents...");

  const research = sqlite.prepare("SELECT * FROM research ORDER BY id").all() as ResearchRow[];
  const existingResIds = new Set(
    (await db.select({ id: researchDocumentsTable.id }).from(researchDocumentsTable)).map((r) => r.id)
  );

  for (const res of research) {
    if (existingResIds.has(res.id ?? 0)) {
      resSkipped++;
      continue;
    }
    if (!res.title || !res.descrption) {
      errors.push(`research id=${res.id}: missing title or content, skipping`);
      resSkipped++;
      continue;
    }
    try {
      await db.insert(researchDocumentsTable).values({
        id: res.id!,
        title: res.title.trim(),
        content: res.descrption.trim(),
        sources: res.footer?.trim() || null,
        slug: makeSlug("research", res.id!, res.title),
      });
      resInserted++;
    } catch (e: unknown) {
      errors.push(`research id=${res.id}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }

  console.log(`  ✓ ${resInserted} research docs inserted, ${resSkipped} skipped`);

  // ─── 4. Seed default settings ─────────────────────────────────────────────
  console.log("\n[4/4] Seeding default settings...");

  const defaults = [
    { key: "site_name", value: "موسوعة الفتاوى الإسلامية" },
    { key: "site_description", value: "مرجع شامل للفتاوى الإسلامية المصنفة" },
    { key: "disclaimer", value: "هذا التطبيق يعرض الفتاوى من مصادر مخزنة في قاعدة البيانات، ولا ينشئ فتاوى جديدة تلقائياً." },
    { key: "contact_email", value: "" },
    { key: "contact_phone", value: "" },
    { key: "social_twitter", value: "" },
    { key: "social_facebook", value: "" },
    { key: "footer_text", value: "جميع الحقوق محفوظة" },
  ];

  for (const s of defaults) {
    await db
      .insert(settingsTable)
      .values(s)
      .onConflictDoNothing();
  }

  console.log("  ✓ Default settings seeded");

  // ─── Summary ───────────────────────────────────────────────────────────────
  console.log("\n════════════════════════════════════");
  console.log("Import complete:");
  console.log(`  Categories : ${catInserted} inserted, ${catSkipped} skipped`);
  console.log(`  Articles   : ${artInserted} inserted, ${artSkipped} skipped`);
  console.log(`  Research   : ${resInserted} inserted, ${resSkipped} skipped`);

  if (errors.length > 0) {
    console.log(`\n⚠ ${errors.length} row-level errors:`);
    errors.forEach((e) => console.log("  •", e));
  } else {
    console.log("\n✓ No errors");
  }

  sqlite.close();
  process.exit(0);
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
