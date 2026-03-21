"use client";

import { useState, useRef } from "react";
import { Upload, FileCheck, AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

type Step = "upload" | "preview" | "importing" | "done" | "error";

interface PreviewData {
  tables: string[];
  articles_count?: number;
  categories_count?: number;
  research_count?: number;
  articles_preview?: Record<string, unknown>[];
  categories_preview?: Record<string, unknown>[];
}

export default function ImportWizard() {
  const [step, setStep] = useState<Step>("upload");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<PreviewData | null>(null);
  const [log, setLog] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) setFile(f);
  };

  const handlePreview = async () => {
    if (!file) return;
    setUploading(true);
    setError("");
    const fd = new FormData();
    fd.append("file", file);
    try {
      const res = await fetch("/api/admin/import?action=preview", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error ?? "فشل قراءة الملف");
        setStep("error");
      } else {
        setPreview(data.preview);
        setStep("preview");
      }
    } catch {
      setError("خطأ في الاتصال");
      setStep("error");
    }
    setUploading(false);
  };

  const handleImport = async () => {
    if (!file) return;
    setStep("importing");
    setError("");
    const fd = new FormData();
    fd.append("file", file);
    try {
      const res = await fetch("/api/admin/import?action=import", { method: "POST", body: fd });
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
    setLog([]);
    setError("");
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <div className="space-y-6">
      {/* Step indicator */}
      <div className="flex items-center gap-3 text-sm">
        {[
          { key: "upload", label: "رفع الملف", num: 1 },
          { key: "preview", label: "معاينة البيانات", num: 2 },
          { key: "done", label: "الاستيراد", num: 3 },
        ].map(({ key, label, num }) => {
          const active = step === key || (key === "done" && step === "importing");
          const past =
            (key === "upload" && ["preview", "importing", "done"].includes(step)) ||
            (key === "preview" && ["importing", "done"].includes(step));
          return (
            <div key={key} className="flex items-center gap-2">
              {num > 1 && <div className={`h-px flex-1 w-8 ${past ? "bg-primary" : "bg-border"}`} />}
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${past ? "bg-primary text-white" : active ? "border-2 border-primary text-primary" : "border-2 border-border text-muted-foreground"}`}>
                {past ? "✓" : num}
              </div>
              <span className={`text-xs ${active ? "text-foreground font-medium" : "text-muted-foreground"}`}>{label}</span>
            </div>
          );
        })}
      </div>

      {/* Upload step */}
      {step === "upload" && (
        <div className="border-2 border-dashed border-border rounded-xl p-10 text-center">
          <Upload className="w-10 h-10 text-muted-foreground mx-auto mb-4" />
          <p className="text-foreground font-medium mb-1">اختر ملف قاعدة بيانات SQLite</p>
          <p className="text-muted-foreground text-sm mb-6">الملفات المقبولة: .db</p>
          <input
            ref={fileRef}
            type="file"
            accept=".db"
            onChange={handleFileChange}
            className="hidden"
            id="file-upload"
          />
          <label htmlFor="file-upload" className="cursor-pointer px-5 py-2.5 border border-border rounded-lg text-sm hover:bg-muted transition-colors inline-block">
            اختيار ملف
          </label>
          {file && (
            <div className="mt-4 flex items-center justify-center gap-2 text-sm text-green-700">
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

      {/* Preview step */}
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
              <h3 className="font-semibold text-sm mb-2">معاينة أول 10 فتاوى:</h3>
              <div className="border border-border rounded-xl overflow-hidden">
                <table className="w-full text-xs">
                  <thead className="bg-muted">
                    <tr>
                      <th className="text-right px-3 py-2 font-medium text-muted-foreground w-12">ID</th>
                      <th className="text-right px-3 py-2 font-medium text-muted-foreground">السؤال (title)</th>
                      <th className="text-center px-3 py-2 font-medium text-muted-foreground w-16">التصنيف</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {preview.articles_preview.map((row, i) => (
                      <tr key={i} className="hover:bg-muted/20">
                        <td className="px-3 py-2 text-muted-foreground">{String(row.id ?? "")}</td>
                        <td className="px-3 py-2 max-w-xs truncate">{String(row.title ?? "").substring(0, 80)}</td>
                        <td className="px-3 py-2 text-center text-muted-foreground">{String(row.tid ?? "—")}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
            <p className="font-semibold mb-1">تعيين الأعمدة (ثابت)</p>
            <ul className="space-y-1 text-xs">
              <li><span className="font-mono">title</span> → <span className="font-medium">question (السؤال)</span></li>
              <li><span className="font-mono">content</span> → <span className="font-medium">answer (الجواب)</span></li>
              <li><span className="font-mono">footer</span> → <span className="font-medium">sources (المصادر)</span></li>
              <li><span className="font-mono">tid</span> → <span className="font-medium">category_id (التصنيف)</span></li>
            </ul>
            <p className="mt-2 text-xs">الصفوف المكررة (بنفس ID) يتم تخطيها تلقائياً.</p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleImport}
              className="px-6 py-2.5 bg-primary text-white rounded-lg text-sm hover:opacity-90 font-semibold"
            >
              بدء الاستيراد
            </button>
            <button onClick={reset} className="px-6 py-2.5 border border-border rounded-lg text-sm hover:bg-muted">
              إلغاء
            </button>
          </div>
        </div>
      )}

      {/* Importing step */}
      {step === "importing" && (
        <div className="text-center py-16">
          <Loader2 className="w-10 h-10 text-primary animate-spin mx-auto mb-4" />
          <p className="text-foreground font-medium">جارٍ الاستيراد...</p>
          <p className="text-muted-foreground text-sm mt-1">قد يستغرق هذا بضع دقائق</p>
        </div>
      )}

      {/* Done step */}
      {step === "done" && (
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-4 bg-green-50 border border-green-200 rounded-xl text-green-700">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <p className="font-semibold">تم الاستيراد بنجاح!</p>
          </div>
          {log.length > 0 && (
            <div className="border border-border rounded-xl overflow-hidden">
              <div className="bg-muted px-4 py-2 text-xs font-medium text-muted-foreground">سجل الاستيراد</div>
              <div className="p-3 max-h-64 overflow-y-auto text-xs font-mono space-y-0.5 bg-background">
                {log.map((line, i) => (
                  <p key={i} className={line.includes("خطأ") || line.includes("Error") ? "text-destructive" : "text-foreground"}>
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

      {/* Error step */}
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
