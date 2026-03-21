import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createHash } from "crypto";
import { writeFile, mkdir, unlink } from "fs/promises";
import { join } from "path";
import { execFile } from "child_process";
import { promisify } from "util";
import { tmpdir } from "os";

const execFileAsync = promisify(execFile);

async function isAdmin(): Promise<boolean> {
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) return false;
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_token")?.value;
  if (!token) return false;
  return token === createHash("sha256").update(adminPassword).digest("hex");
}

const PREVIEW_SCRIPT = `
import sys
import json
import sqlite3

db_path = sys.argv[1]
conn = sqlite3.connect(db_path)
conn.row_factory = sqlite3.Row
cur = conn.cursor()

result = {}

# Get tables
cur.execute("SELECT name FROM sqlite_master WHERE type='table'")
tables = [r[0] for r in cur.fetchall()]
result['tables'] = tables

# Preview article table
if 'article' in tables:
    cur.execute("SELECT id, title, content, tid, footer FROM article LIMIT 10")
    rows = cur.fetchall()
    result['articles_preview'] = [dict(r) for r in rows]
    cur.execute("SELECT COUNT(*) FROM article")
    result['articles_count'] = cur.fetchone()[0]

# Preview term table
if 'term' in tables:
    cur.execute("SELECT id, title, parent FROM term LIMIT 5")
    rows = cur.fetchall()
    result['categories_preview'] = [dict(r) for r in rows]
    cur.execute("SELECT COUNT(*) FROM term")
    result['categories_count'] = cur.fetchone()[0]

# Preview research table
if 'research' in tables:
    cur.execute("SELECT id, title FROM research LIMIT 5")
    rows = cur.fetchall()
    result['research_preview'] = [dict(r) for r in rows]
    cur.execute("SELECT COUNT(*) FROM research")
    result['research_count'] = cur.fetchone()[0]

conn.close()
print(json.dumps(result, ensure_ascii=False))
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
    if (ext !== "db") {
      return NextResponse.json({ error: "يرجى رفع ملف SQLite (.db)" }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const tmpDir = tmpdir();
    const tmpPath = join(tmpDir, `fatwa_import_${Date.now()}.db`);
    await writeFile(tmpPath, buffer);

    if (action === "preview") {
      const scriptPath = join(tmpDir, `preview_${Date.now()}.py`);
      await writeFile(scriptPath, PREVIEW_SCRIPT);

      try {
        const { stdout } = await execFileAsync("python3", [scriptPath, tmpPath], { timeout: 15000 });
        const data = JSON.parse(stdout);
        await unlink(scriptPath).catch(() => {});
        await unlink(tmpPath).catch(() => {});
        return NextResponse.json({ success: true, preview: data, tmpFile: null });
      } catch (err) {
        await unlink(scriptPath).catch(() => {});
        await unlink(tmpPath).catch(() => {});
        return NextResponse.json({ error: "فشل قراءة الملف. تأكد أنه قاعدة بيانات SQLite صحيحة." }, { status: 400 });
      }
    }

    if (action === "import") {
      const scriptPath = join(process.cwd(), "..", "..", "scripts", "src", "import-sqlite.py");

      const env = { ...process.env, IMPORT_DB_PATH: tmpPath };

      try {
        const { stdout, stderr } = await execFileAsync("python3", [scriptPath], {
          timeout: 120000,
          env,
          maxBuffer: 10 * 1024 * 1024,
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

    await unlink(tmpPath).catch(() => {});
    return NextResponse.json({ error: "إجراء غير معروف" }, { status: 400 });
  } catch (err) {
    return NextResponse.json({ error: "خطأ في معالجة الطلب" }, { status: 500 });
  }
}
