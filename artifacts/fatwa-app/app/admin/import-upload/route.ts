import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createHash } from "crypto";
import { writeFile, unlink } from "fs/promises";
import { join } from "path";
import { execFile } from "child_process";
import { promisify } from "util";
import { tmpdir } from "os";

export const maxDuration = 300;

const execFileAsync = promisify(execFile);

async function isAdmin(): Promise<boolean> {
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) return false;
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_token")?.value;
  if (!token) return false;
  return token === createHash("sha256").update(adminPassword).digest("hex");
}

const SQLITE_PREVIEW_SCRIPT = `
import sys, json, sqlite3
db_path = sys.argv[1]
conn = sqlite3.connect(db_path)
conn.row_factory = sqlite3.Row
cur = conn.cursor()
result = {}
cur.execute("SELECT name FROM sqlite_master WHERE type='table'")
tables = [r[0] for r in cur.fetchall()]
result['tables'] = tables
if 'article' in tables:
    cur.execute("SELECT id, title, content, tid, footer FROM article LIMIT 10")
    rows = cur.fetchall()
    result['articles_preview'] = [dict(r) for r in rows]
    cur.execute("SELECT COUNT(*) FROM article")
    result['articles_count'] = cur.fetchone()[0]
if 'term' in tables:
    cur.execute("SELECT id, title, parent FROM term LIMIT 5")
    rows = cur.fetchall()
    result['categories_preview'] = [dict(r) for r in rows]
    cur.execute("SELECT COUNT(*) FROM term")
    result['categories_count'] = cur.fetchone()[0]
if 'research' in tables:
    cur.execute("SELECT id, title FROM research LIMIT 5")
    rows = cur.fetchall()
    result['research_preview'] = [dict(r) for r in rows]
    cur.execute("SELECT COUNT(*) FROM research")
    result['research_count'] = cur.fetchone()[0]
conn.close()
print(json.dumps(result, ensure_ascii=False))
`;

const CSV_PREVIEW_SCRIPT = `
import sys, json, csv
path = sys.argv[1]
rows = []
with open(path, encoding='utf-8', errors='replace') as f:
    reader = csv.DictReader(f)
    headers = reader.fieldnames or []
    for i, row in enumerate(reader):
        if i < 10:
            rows.append(dict(row))
        else:
            break
    for _ in reader:
        pass  # count remaining
total = sum(1 for _ in open(path, encoding='utf-8', errors='replace')) - 1
result = {
    'format': 'csv',
    'headers': list(headers),
    'articles_preview': rows,
    'articles_count': total,
}
print(json.dumps(result, ensure_ascii=False))
`;

const JSON_PREVIEW_SCRIPT = `
import sys, json
path = sys.argv[1]
with open(path, encoding='utf-8', errors='replace') as f:
    data = json.load(f)
if isinstance(data, dict) and 'articles' in data:
    rows = data['articles']
elif isinstance(data, list):
    rows = data
else:
    rows = []
headers = list(rows[0].keys()) if rows else []
result = {
    'format': 'json',
    'headers': headers,
    'articles_preview': rows[:10],
    'articles_count': len(rows),
}
print(json.dumps(result, ensure_ascii=False))
`;

const CSV_IMPORT_SCRIPT = `
import sys, json, csv, os, re, psycopg2

def slugify(text, max_len=40):
    text = re.sub(r'[\u0610-\u061a\u064b-\u065f]', '', text or '')
    text = re.sub(r'[^\u0621-\u063a\u0641-\u064a\w\s-]', '', text)
    text = text.strip()
    text = re.sub(r'\s+', '-', text)
    text = re.sub(r'-+', '-', text)
    return text[:max_len].rstrip('-')

db_url = os.environ.get('DATABASE_URL')
path = sys.argv[1]
mapping = json.loads(sys.argv[2])

conn = psycopg2.connect(db_url)
cur = conn.cursor()

imported = 0
skipped = 0
errors = []

with open(path, encoding='utf-8', errors='replace') as f:
    reader = csv.DictReader(f)
    for i, row in enumerate(reader):
        try:
            question = (row.get(mapping.get('question',''), '') or '').strip()
            answer = (row.get(mapping.get('answer',''), '') or '').strip()
            sources = (row.get(mapping.get('sources',''), '') or '').strip() or None
            cat_id_raw = row.get(mapping.get('categoryId',''), '')
            cat_id = int(cat_id_raw) if cat_id_raw and str(cat_id_raw).strip().isdigit() else None

            if not question or not answer:
                errors.append(f"Row {i+2}: missing question or answer")
                continue

            cur.execute("SELECT COUNT(*) FROM articles WHERE question=%s", (question,))
            if cur.fetchone()[0] > 0:
                skipped += 1
                continue

            cur.execute("SELECT COALESCE(MAX(id),0)+1 FROM articles")
            new_id = cur.fetchone()[0]
            prefix = slugify(question)
            slug = f"{new_id}-{prefix}" if prefix else f"fatwa-{new_id}"
            cur.execute(
                "INSERT INTO articles (id,question,answer,sources,category_id,slug,is_published,is_disabled,created_at,updated_at) VALUES (%s,%s,%s,%s,%s,%s,true,false,NOW(),NOW()) ON CONFLICT (id) DO NOTHING",
                (new_id, question, answer, sources, cat_id, slug)
            )
            imported += 1
        except Exception as e:
            errors.append(f"Row {i+2}: {e}")

conn.commit()
conn.close()

print(f"IMPORT_DONE: imported={imported}, skipped={skipped}, errors={len(errors)}")
for e in errors[:20]:
    print(f"ROW_ERROR: {e}")
`;

const JSON_IMPORT_SCRIPT = `
import sys, json, os, re, psycopg2

def slugify(text, max_len=40):
    text = re.sub(r'[\u0610-\u061a\u064b-\u065f]', '', text or '')
    text = re.sub(r'[^\u0621-\u063a\u0641-\u064a\w\s-]', '', text)
    text = text.strip()
    text = re.sub(r'\s+', '-', text)
    text = re.sub(r'-+', '-', text)
    return text[:max_len].rstrip('-')


db_url = os.environ.get('DATABASE_URL')
path = sys.argv[1]
mapping = json.loads(sys.argv[2])

with open(path, encoding='utf-8', errors='replace') as f:
    data = json.load(f)

if isinstance(data, dict) and 'articles' in data:
    rows = data['articles']
elif isinstance(data, list):
    rows = data
else:
    rows = []

conn = psycopg2.connect(db_url)
cur = conn.cursor()

imported = 0
skipped = 0
errors = []

for i, row in enumerate(rows):
    try:
        question = (row.get(mapping.get('question',''), '') or '').strip()
        answer = (row.get(mapping.get('answer',''), '') or '').strip()
        sources = (row.get(mapping.get('sources',''), '') or '').strip() or None
        cat_id_raw = row.get(mapping.get('categoryId',''), '')
        cat_id = int(cat_id_raw) if cat_id_raw and str(cat_id_raw).strip().isdigit() else None

        if not question or not answer:
            errors.append(f"Row {i+1}: missing question or answer")
            continue

        cur.execute("SELECT COUNT(*) FROM articles WHERE question=%s", (question,))
        if cur.fetchone()[0] > 0:
            skipped += 1
            continue

        cur.execute("SELECT COALESCE(MAX(id),0)+1 FROM articles")
        new_id = cur.fetchone()[0]
        prefix = slugify(question)
        slug = f"{new_id}-{prefix}" if prefix else f"fatwa-{new_id}"
        cur.execute(
            "INSERT INTO articles (id,question,answer,sources,category_id,slug,is_published,is_disabled,created_at,updated_at) VALUES (%s,%s,%s,%s,%s,%s,true,false,NOW(),NOW()) ON CONFLICT (id) DO NOTHING",
            (new_id, question, answer, sources, cat_id, slug)
        )
        imported += 1
    except Exception as e:
        errors.append(f"Row {i+1}: {e}")

conn.commit()
conn.close()

print(f"IMPORT_DONE: imported={imported}, skipped={skipped}, errors={len(errors)}")
for e in errors[:20]:
    print(f"ROW_ERROR: {e}")
`;

export async function POST(request: NextRequest) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const action = request.nextUrl.searchParams.get("action") ?? "preview";

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    if (!file) {
      return NextResponse.json({ error: "لم يتم رفع أي ملف" }, { status: 400 });
    }

    const ext = file.name.split(".").pop()?.toLowerCase();
    if (!ext || !["db", "csv", "json"].includes(ext)) {
      return NextResponse.json({ error: "يرجى رفع ملف بصيغة .db أو .csv أو .json" }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const tmp = tmpdir();
    const tmpPath = join(tmp, `fatwa_import_${Date.now()}.${ext}`);
    await writeFile(tmpPath, buffer);

    if (action === "preview") {
      let script: string;
      if (ext === "db") {
        script = SQLITE_PREVIEW_SCRIPT;
      } else if (ext === "csv") {
        script = CSV_PREVIEW_SCRIPT;
      } else {
        script = JSON_PREVIEW_SCRIPT;
      }
      const scriptPath = join(tmp, `preview_${Date.now()}.py`);
      await writeFile(scriptPath, script);

      try {
        const { stdout } = await execFileAsync("python3", [scriptPath, tmpPath], { timeout: 60000 });
        const data = JSON.parse(stdout);
        await unlink(scriptPath).catch(() => {});
        await unlink(tmpPath).catch(() => {});
        return NextResponse.json({ success: true, preview: { ...data, format: ext }, tmpFile: null });
      } catch (err) {
        await unlink(scriptPath).catch(() => {});
        await unlink(tmpPath).catch(() => {});
        return NextResponse.json({ error: "فشل قراءة الملف. تأكد أن الملف بصيغة صحيحة." }, { status: 400 });
      }
    }

    if (action === "import") {
      if (ext === "db") {
        const scriptPath = join(process.cwd(), "..", "..", "scripts", "src", "import-sqlite.py");
        const env = { ...process.env, IMPORT_DB_PATH: tmpPath };
        try {
          const { stdout, stderr } = await execFileAsync("python3", [scriptPath], {
            timeout: 600000,
            env,
            maxBuffer: 50 * 1024 * 1024,
          });
          await unlink(tmpPath).catch(() => {});
          const lines = (stdout + stderr).split("\n").filter(Boolean);
          return NextResponse.json({ success: true, log: lines });
        } catch (err: unknown) {
          await unlink(tmpPath).catch(() => {});
          const msg = err instanceof Error ? err.message : "خطأ غير معروف";
          return NextResponse.json({ error: `فشل الاستيراد: ${msg}` }, { status: 500 });
        }
      }

      if (ext === "csv" || ext === "json") {
        const mappingRaw = formData.get("mapping") as string | null;
        const mapping = mappingRaw ? JSON.parse(mappingRaw) : {};

        const script = ext === "csv" ? CSV_IMPORT_SCRIPT : JSON_IMPORT_SCRIPT;
        const scriptPath = join(tmp, `import_${Date.now()}.py`);
        await writeFile(scriptPath, script);

        try {
          const { stdout, stderr } = await execFileAsync(
            "python3",
            [scriptPath, tmpPath, JSON.stringify(mapping)],
            { timeout: 600000, env: process.env, maxBuffer: 50 * 1024 * 1024 }
          );
          await unlink(scriptPath).catch(() => {});
          await unlink(tmpPath).catch(() => {});
          const lines = (stdout + "\n" + stderr).split("\n").filter(Boolean);
          return NextResponse.json({ success: true, log: lines });
        } catch (err: unknown) {
          await unlink(scriptPath).catch(() => {});
          await unlink(tmpPath).catch(() => {});
          const msg = err instanceof Error ? err.message : "خطأ غير معروف";
          return NextResponse.json({ error: `فشل الاستيراد: ${msg}` }, { status: 500 });
        }
      }
    }

    await unlink(tmpPath).catch(() => {});
    return NextResponse.json({ error: "إجراء غير معروف" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "خطأ في معالجة الطلب" }, { status: 500 });
  }
}
