#!/usr/bin/env python3
"""Import SQLite database into PostgreSQL."""
import sqlite3
import psycopg2
import os
import re
import sys

DB_PATH = os.environ.get("IMPORT_DB_PATH") or os.path.join(os.path.dirname(__file__), "../../attached_assets/التعديل_مع_الكلام_1774113870569.db")
DATABASE_URL = os.environ.get("DATABASE_URL")

if not DATABASE_URL:
    print("ERROR: DATABASE_URL not set")
    sys.exit(1)

def slugify_text(text, max_len=40):
    import unicodedata
    text = re.sub(r'[\u0610-\u061A\u064B-\u065F]', '', text or '')
    text = re.sub(r'[^\u0621-\u063A\u0641-\u064A\w\s-]', '', text)
    text = text.strip()
    text = re.sub(r'\s+', '-', text)
    text = re.sub(r'-+', '-', text)
    return text[:max_len].rstrip('-')

def make_slug(prefix, id_, title=None):
    if title:
        part = slugify_text(title)
        if part:
            return f"{id_}-{part}"
    return f"{prefix}-{id_}"

def compute_level(id_, parent_map):
    parent = parent_map.get(id_, 0)
    if not parent:
        return 1
    grandparent = parent_map.get(parent, 0)
    if not grandparent:
        return 2
    return 3

print(f"Opening SQLite database: {DB_PATH}")
sqlite_conn = sqlite3.connect(DB_PATH)
sqlite_conn.row_factory = sqlite3.Row
sqlite_cur = sqlite_conn.cursor()

# Connect to PostgreSQL
pg_conn = psycopg2.connect(DATABASE_URL)
pg_conn.autocommit = False
pg_cur = pg_conn.cursor()

cat_inserted = 0
cat_skipped = 0
art_inserted = 0
art_skipped = 0
res_inserted = 0
res_skipped = 0
errors = []

# 1. Import categories (terms)
print("\n[1/4] Importing categories...")

sqlite_cur.execute("SELECT * FROM term ORDER BY id")
terms = sqlite_cur.fetchall()

parent_map = {}
for t in terms:
    parent_map[t["id"]] = t["parent"]

# Get existing category IDs
pg_cur.execute("SELECT id FROM categories")
existing_cat_ids = {row[0] for row in pg_cur.fetchall()}

for t in terms:
    if not t["title"] or not t["title"].strip():
        cat_skipped += 1
        continue
    if t["id"] in existing_cat_ids:
        cat_skipped += 1
        continue

    level = compute_level(t["id"], parent_map)
    parent_id = t["parent"] if t["parent"] else None

    try:
        pg_cur.execute(
            """INSERT INTO categories (id, title, parent_id, level, sort_order, slug)
               VALUES (%s, %s, %s, %s, %s, %s)
               ON CONFLICT (id) DO NOTHING""",
            (t["id"], t["title"].strip(), parent_id, level, 0, make_slug("cat", t["id"], t["title"].strip()))
        )
        if pg_cur.rowcount > 0:
            cat_inserted += 1
        else:
            cat_skipped += 1
    except Exception as e:
        errors.append(f"category id={t['id']}: {e}")
        cat_skipped += 1

pg_conn.commit()
print(f"  ✓ {cat_inserted} categories inserted, {cat_skipped} skipped")

# 2. Import articles
print("\n[2/4] Importing articles...")

sqlite_cur.execute("SELECT * FROM article ORDER BY id")
articles = sqlite_cur.fetchall()

pg_cur.execute("SELECT id FROM articles")
existing_art_ids = {row[0] for row in pg_cur.fetchall()}

pg_cur.execute("SELECT id FROM categories")
valid_cat_ids = {row[0] for row in pg_cur.fetchall()}

for a in articles:
    if a["id"] in existing_art_ids:
        art_skipped += 1
        continue

    title = a["title"]
    content = a["content"]

    if not title or not title.strip():
        art_skipped += 1
        continue
    if not content or not content.strip():
        art_skipped += 1
        continue

    # Map tid to category_id
    tid = a["tid"]
    category_id = tid if (tid and tid != 0 and tid in valid_cat_ids) else None

    try:
        pg_cur.execute(
            """INSERT INTO articles (id, question, answer, category_id, sources, slug, is_published, is_disabled)
               VALUES (%s, %s, %s, %s, %s, %s, true, false)
               ON CONFLICT (id) DO NOTHING""",
            (a["id"], title.strip(), content.strip(), category_id,
             a["footer"].strip() if a["footer"] else None,
             make_slug("fatwa", a["id"], title.strip()))
        )
        if pg_cur.rowcount > 0:
            art_inserted += 1
        else:
            art_skipped += 1
    except Exception as e:
        errors.append(f"article id={a['id']}: {e}")
        art_skipped += 1

pg_conn.commit()
print(f"  ✓ {art_inserted} articles inserted, {art_skipped} skipped")

# 3. Import research
print("\n[3/4] Importing research documents...")

sqlite_cur.execute("SELECT * FROM research ORDER BY id")
research_docs = sqlite_cur.fetchall()

pg_cur.execute("SELECT id FROM research_documents")
existing_res_ids = {row[0] for row in pg_cur.fetchall()}

for r in research_docs:
    if r["id"] in existing_res_ids:
        res_skipped += 1
        continue

    if not r["title"] or not r["title"].strip():
        res_skipped += 1
        continue
    content = r["descrption"] if r["descrption"] else None
    if not content or not content.strip():
        res_skipped += 1
        continue

    try:
        pg_cur.execute(
            """INSERT INTO research_documents (id, title, content, sources, slug)
               VALUES (%s, %s, %s, %s, %s)
               ON CONFLICT (id) DO NOTHING""",
            (r["id"], r["title"].strip(), content.strip(),
             r["footer"].strip() if r["footer"] else None,
             make_slug("research", r["id"], r["title"].strip()))
        )
        if pg_cur.rowcount > 0:
            res_inserted += 1
        else:
            res_skipped += 1
    except Exception as e:
        errors.append(f"research id={r['id']}: {e}")
        res_skipped += 1

pg_conn.commit()
print(f"  ✓ {res_inserted} research docs inserted, {res_skipped} skipped")

# 4. Seed default settings
print("\n[4/4] Seeding default settings...")

defaults = [
    ("site_name", "موسوعة الفتاوى الإسلامية"),
    ("description", "مرجع شامل للفتاوى الإسلامية المصنفة"),
    ("disclaimer", "هذا التطبيق يعرض الفتاوى من مصادر مخزنة في قاعدة البيانات، ولا ينشئ فتاوى جديدة تلقائياً."),
    ("contact", ""),
]

for key, value in defaults:
    pg_cur.execute(
        """INSERT INTO settings (key, value) VALUES (%s, %s) ON CONFLICT (key) DO NOTHING""",
        (key, value)
    )

pg_conn.commit()
print("  ✓ Default settings seeded")

print("\n════════════════════════════════════")
print("Import complete:")
print(f"  Categories : {cat_inserted} inserted, {cat_skipped} skipped")
print(f"  Articles   : {art_inserted} inserted, {art_skipped} skipped")
print(f"  Research   : {res_inserted} inserted, {res_skipped} skipped")

if errors:
    print(f"\n⚠ {len(errors)} row-level errors:")
    for e in errors[:10]:
        print(f"  • {e}")
    if len(errors) > 10:
        print(f"  ... and {len(errors) - 10} more")
else:
    print("\n✓ No errors")

sqlite_conn.close()
pg_conn.close()
