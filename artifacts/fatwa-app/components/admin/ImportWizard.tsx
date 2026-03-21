"use client";

import { useState, useRef } from "react";
import { Upload, FileCheck, AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

type Step = "upload" | "mapping" | "preview" | "importing" | "done" | "error";
type Format = "db" | "csv" | "json";

interface ColumnMapping {
  question: string;
  answer: string;
  sources: string;
  categoryId: string;
}

interface PreviewData {
  format: Format;
  tables?: string[];
  headers?: string[];
  articles_count?: number;
  categories_count?: number;
  research_count?: number;
  articles_preview?: Record<string, unknown>[];
  categories_preview?: Record<string, unknown>[];
}

const DEFAULT_LABELS: Record<keyof ColumnMapping, string> = {
  question: "السؤال *",
  answer: "الإجابة *",
  sources: "المصادر",
  categoryId: "التصنيف",
};

const SQLITE_DEFAULT_MAPPING: ColumnMapping = {
  question: "title",
  answer: "content",
  sources: "footer",
  categoryId: "tid",
};

export default function ImportWizard() {
  const [step, setStep] = useState<Step>("upload");
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<Format>("db");
  const [preview, setPreview] = useState<PreviewData | null>(null);
  const [mapping, setMapping] = useState<ColumnMapping>({ question: "", answer: "", sources: "", categoryId: "" });
  const [log, setLog] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    const ext = f.name.split(".").pop()?.toLowerCase() as Format;
    if (["db", "csv", "json"].includes(ext)) setFormat(ext);
  };

  const handlePreview = async () => {
    if (!file) return;
    setUploading(true);
    setError("");
    const fd = new FormData();
    fd.append("file", file);
    try {
      const res = await fetch("/admin/import-upload?action=preview", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error ?? "فشل قراءة الملف");
        setStep("error");
      } else {
        setPreview(data.preview);
        if (format === "db") {
          setMapping(SQLITE_DEFAULT_MAPPING);
          setStep("preview");
        } else {
          const headers: string[] = data.preview.headers ?? [];
          const guessField = (keywords: string[]) =>
            headers.find((h) => keywords.some((k) => h.toLowerCase().includes(k))) ?? "";
          setMapping({
            question: guessField(["question", "title", "سؤال", "عنوان"]),
            answer: guessField(["answer", "content", "body", "جواب", "إجابة", "محتوى"]),
            sources: guessField(["source", "ref", "footer", "مصدر"]),
            categoryId: guessField(["category", "tid", "cat", "تصنيف"]),
          });
          setStep("mapping");
        }
      }
    } catch {
      setError("خطأ في الاتصال");
      setStep("error");
    }
    setUploading(false);
  };

  const handleApplyMapping = () => {
    setStep("preview");
  };

  const handleImport = async () => {
    if (!file) return;
    setStep("importing");
    setError("");
    const fd = new FormData();
    fd.append("file", file);
    if (format !== "db") {
      fd.append("mapping", JSON.stringify(mapping));
    }
    try {
      const res = await fetch("/admin/import-upload?action=import", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error ?? "فشل الاستيراد");
        setStep("error");
      } else {
        setLog(data.log ?? []);
        setStep("done");
      }
    } catch {
      setError("خطأ في الاتصال");
      setStep("error");
    }
  };

  const reset = () => {
    setStep("upload");
    setFile(null);
    setPreview(null);
    setMapping({ question: "", answer: "", sources: "", categoryId: "" });
    setLog([]);
    setError("");
    setFormat("db");
    if (fileRef.current) fileRef.current.value = "";
  };

  const steps = [
    { key: "upload", label: "رفع الملف", num: 1 },
    { key: "mapping", label: "تعيين الأعمدة", num: 2 },
    { key: "preview", label: "معاينة", num: 3 },
    { key: "done", label: "الاستيراد", num: 4 },
  ];

  const stepOrder = ["upload", "mapping", "preview", "importing", "done", "error"];
  const currentIdx = stepOrder.indexOf(step);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-sm flex-wrap">
        {steps.map(({ key, label, num }) => {
          const keyIdx = stepOrder.indexOf(key);
          const past = currentIdx > keyIdx && step !== "error";
          const active = step === key || (key === "preview" && step === "importing") || (key === "done" && step === "importing");
          const skip = key === "mapping" && format === "db";
          if (skip) return null;
          return (
            <div key={key} className="flex items-center gap-2">
              {num > 1 && <div className={`h-px w-6 ${past ? "bg-primary" : "bg-border"}`} />}
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${past ? "bg-primary text-white" : active ? "border-2 border-primary text-primary" : "border-2 border-border text-muted-foreground"}`}>
                {past ? "✓" : num}
              </div>
              <span className={`text-xs ${active ? "text-foreground font-medium" : "text-muted-foreground"}`}>{label}</span>
            </div>
          );
        })}
      </div>

      {step === "upload" && (
        <div className="border-2 border-dashed border-border rounded-xl p-10 text-center">
          <Upload className="w-10 h-10 text-muted-foreground mx-auto mb-4" />
          <p className="text-foreground font-medium mb-1">اختر ملف البيانات</p>
          <p className="text-muted-foreground text-sm mb-6">الملفات المقبولة: .db (SQLite) · .csv · .json</p>
          <input
            ref={fileRef}
            type="file"
            accept=".db,.csv,.json"
            onChange={handleFileChange}
            className="hidden"
            id="file-upload"
          />
          <label htmlFor="file-upload" className="cursor-pointer px-5 py-2.5 border border-border rounded-lg text-sm hover:bg-muted transition-colors inline-block">
            اختيار ملف
          </label>
          {file && (
            <div className="mt-4 flex items-center justify-center gap-2 text-sm text-green-700 dark:text-green-400">
              <FileCheck className="w-4 h-4" />
              {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
            </div>
          )}
          <div className="mt-6">
            <button
              onClick={handlePreview}
              disabled={!file || uploading}
              className="px-6 py-2.5 bg-primary text-white rounded-lg text-sm hover:opacity-90 disabled:opacity-50 flex items-center gap-2 mx-auto"
            >
              {uploading && <Loader2 className="w-4 h-4 animate-spin" />}
              {uploading ? "جارٍ القراءة..." : "معاينة البيانات"}
            </button>
          </div>
        </div>
      )}

      {step === "mapping" && preview && (
        <div className="space-y-4">
          <div className="p-4 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-xl text-sm text-blue-800 dark:text-blue-300">
            <p className="font-semibold mb-1">تعيين الأعمدة</p>
            <p className="text-xs">حدد الأعمدة في ملفك التي تقابل حقول الفتاوى. الحقول المعلّمة بـ (*) مطلوبة.</p>
          </div>

          {preview.articles_preview && preview.articles_preview.length > 0 && (
            <div className="text-xs text-muted-foreground">
              <span className="font-medium">الأعمدة المكتشفة: </span>
              {preview.headers?.join(" · ")}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(Object.keys(DEFAULT_LABELS) as (keyof ColumnMapping)[]).map((field) => (
              <div key={field}>
                <label className="block text-sm font-medium mb-1">{DEFAULT_LABELS[field]}</label>
                <select
                  value={mapping[field]}
                  onChange={(e) => setMapping((m) => ({ ...m, [field]: e.target.value }))}
                  className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">— لا شيء —</option>
                  {preview.headers?.map((h) => (
                    <option key={h} value={h}>{h}</option>
                  ))}
                </select>
              </div>
            ))}
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleApplyMapping}
              disabled={!mapping.question || !mapping.answer}
              className="px-6 py-2.5 bg-primary text-white rounded-lg text-sm hover:opacity-90 disabled:opacity-50"
            >
              تأكيد التعيين والمعاينة
            </button>
            <button onClick={reset} className="px-6 py-2.5 border border-border rounded-lg text-sm hover:bg-muted">
              إلغاء
            </button>
          </div>
        </div>
      )}

      {step === "preview" && preview && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            {preview.articles_count !== undefined && (
              <div className="border border-border rounded-xl p-4 text-center bg-card">
                <p className="text-2xl font-bold text-primary">{preview.articles_count.toLocaleString("ar")}</p>
                <p className="text-xs text-muted-foreground mt-1">فتوى</p>
              </div>
            )}
            {preview.categories_count !== undefined && (
              <div className="border border-border rounded-xl p-4 text-center bg-card">
                <p className="text-2xl font-bold text-accent">{preview.categories_count.toLocaleString("ar")}</p>
                <p className="text-xs text-muted-foreground mt-1">تصنيف</p>
              </div>
            )}
            {preview.research_count !== undefined && (
              <div className="border border-border rounded-xl p-4 text-center bg-card">
                <p className="text-2xl font-bold text-blue-600">{preview.research_count.toLocaleString("ar")}</p>
                <p className="text-xs text-muted-foreground mt-1">بحث</p>
              </div>
            )}
          </div>

          {preview.articles_preview && preview.articles_preview.length > 0 && (
            <div>
              <h3 className="font-semibold text-sm mb-2">معاينة أول 10 سجلات:</h3>
              <div className="border border-border rounded-xl overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-muted">
                    <tr>
                      <th className="text-right px-3 py-2 font-medium text-muted-foreground">
                        {format === "db" ? "السؤال (title)" : `السؤال (${mapping.question || "—"})`}
                      </th>
                      <th className="text-right px-3 py-2 font-medium text-muted-foreground w-24">
                        {format === "db" ? "التصنيف (tid)" : `التصنيف (${mapping.categoryId || "—"})`}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {preview.articles_preview.map((row, i) => {
                      const qField = format === "db" ? "title" : mapping.question;
                      const catField = format === "db" ? "tid" : mapping.categoryId;
                      return (
                        <tr key={i} className="hover:bg-muted/20">
                          <td className="px-3 py-2 max-w-xs truncate">{String(row[qField] ?? "").substring(0, 80)}</td>
                          <td className="px-3 py-2 text-center text-muted-foreground">{String(row[catField] ?? "—")}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-xl p-4 text-sm text-amber-800 dark:text-amber-300">
            <p className="font-semibold mb-1">تعيين الأعمدة</p>
            <ul className="space-y-1 text-xs">
              {format === "db" ? (
                <>
                  <li><span className="font-mono">title</span> → <span className="font-medium">السؤال</span></li>
                  <li><span className="font-mono">content</span> → <span className="font-medium">الجواب</span></li>
                  <li><span className="font-mono">footer</span> → <span className="font-medium">المصادر</span></li>
                  <li><span className="font-mono">tid</span> → <span className="font-medium">التصنيف</span></li>
                </>
              ) : (
                <>
                  <li><span className="font-mono">{mapping.question || "—"}</span> → <span className="font-medium">السؤال</span></li>
                  <li><span className="font-mono">{mapping.answer || "—"}</span> → <span className="font-medium">الجواب</span></li>
                  {mapping.sources && <li><span className="font-mono">{mapping.sources}</span> → <span className="font-medium">المصادر</span></li>}
                  {mapping.categoryId && <li><span className="font-mono">{mapping.categoryId}</span> → <span className="font-medium">التصنيف</span></li>}
                </>
              )}
            </ul>
            <p className="mt-2 text-xs">الصفوف المكررة (نفس نص السؤال) يتم تخطيها تلقائياً.</p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleImport}
              className="px-6 py-2.5 bg-primary text-white rounded-lg text-sm hover:opacity-90 font-semibold"
            >
              بدء الاستيراد
            </button>
            {format !== "db" && (
              <button onClick={() => setStep("mapping")} className="px-6 py-2.5 border border-border rounded-lg text-sm hover:bg-muted">
                تعديل التعيين
              </button>
            )}
            <button onClick={reset} className="px-6 py-2.5 border border-border rounded-lg text-sm hover:bg-muted">
              إلغاء
            </button>
          </div>
        </div>
      )}

      {step === "importing" && (
        <div className="text-center py-16">
          <Loader2 className="w-10 h-10 text-primary animate-spin mx-auto mb-4" />
          <p className="text-foreground font-medium text-lg">جارٍ الاستيراد...</p>
          <p className="text-muted-foreground text-sm mt-2">قد يستغرق الاستيراد من 2 إلى 10 دقائق حسب حجم قاعدة البيانات</p>
          <p className="text-muted-foreground text-sm mt-1">يرجى عدم إغلاق الصفحة أو النقر على أي شيء</p>
        </div>
      )}

      {step === "done" && (
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-4 bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800 rounded-xl text-green-700 dark:text-green-400">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <p className="font-semibold">تم الاستيراد بنجاح!</p>
          </div>
          {log.length > 0 && (
            <div className="border border-border rounded-xl overflow-hidden">
              <div className="bg-muted px-4 py-2 text-xs font-medium text-muted-foreground">سجل الاستيراد</div>
              <div className="p-3 max-h-64 overflow-y-auto text-xs font-mono space-y-0.5 bg-background">
                {log.map((line, i) => (
                  <p key={i} className={line.includes("خطأ") || line.includes("Error") || line.includes("ROW_ERROR") ? "text-destructive" : "text-foreground"}>
                    {line}
                  </p>
                ))}
              </div>
            </div>
          )}
          <button onClick={reset} className="px-5 py-2.5 border border-border rounded-lg text-sm hover:bg-muted">
            استيراد ملف آخر
          </button>
        </div>
      )}

      {step === "error" && (
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-4 bg-destructive/10 border border-destructive/30 rounded-xl text-destructive">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">حدث خطأ</p>
              <p className="text-sm mt-0.5">{error}</p>
            </div>
          </div>
          <button onClick={reset} className="px-5 py-2.5 border border-border rounded-lg text-sm hover:bg-muted">
            إعادة المحاولة
          </button>
        </div>
      )}
    </div>
  );
}
