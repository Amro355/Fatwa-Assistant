import { isAdminAuthenticated } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, Database, Info } from "lucide-react";

export default async function AdminImportPage() {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) redirect("/admin/login");

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="flex items-center gap-2 text-muted-foreground mb-6 text-sm">
        <Link href="/admin" className="hover:text-primary transition-colors">لوحة الإدارة</Link>
        <ChevronLeft className="w-4 h-4" />
        <span className="text-foreground font-medium">استيراد البيانات</span>
      </div>

      <h1 className="text-3xl font-bold mb-8">استيراد البيانات</h1>

      <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 mb-8 flex gap-3">
        <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
        <div className="text-sm text-blue-800 leading-relaxed">
          <p className="font-semibold mb-1">تعليمات الاستيراد</p>
          <p>
            لاستيراد البيانات من قاعدة بيانات SQLite، قم بتشغيل الأمر التالي من مجلد المشروع الرئيسي:
          </p>
          <pre className="bg-blue-100 rounded-lg px-3 py-2 mt-2 font-mono text-xs overflow-x-auto" dir="ltr">
            pnpm --filter @workspace/scripts run import-sqlite
          </pre>
          <p className="mt-2">
            سيقوم هذا الأمر باستيراد جميع الفتاوى والتصنيفات والأبحاث من قاعدة البيانات.
          </p>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
            <Database className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h2 className="font-bold text-lg">حالة قاعدة البيانات</h2>
            <p className="text-muted-foreground text-sm">عرض إحصائيات قاعدة البيانات الحالية</p>
          </div>
        </div>

        <Link
          href="/admin"
          className="text-primary hover:underline text-sm"
        >
          العودة إلى لوحة الإدارة لعرض الإحصائيات
        </Link>
      </div>
    </div>
  );
}
