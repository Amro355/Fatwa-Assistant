import { isAdminAuthenticated } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getStats, getSettings } from "@/lib/queries";
import Link from "next/link";
import { adminLogout } from "@/lib/actions";
import { BookOpen, Tag, FileText, Settings, LogOut, Database } from "lucide-react";

export default async function AdminDashboard() {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) redirect("/admin/login");

  const [stats, settings] = await Promise.all([getStats(), getSettings()]);

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">لوحة الإدارة</h1>
          <p className="text-muted-foreground mt-1">مرحباً بك في لوحة تحكم الموسوعة</p>
        </div>
        <form action={adminLogout}>
          <button type="submit" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-destructive transition-colors border border-border rounded-lg px-4 py-2">
            <LogOut className="w-4 h-4" />
            تسجيل الخروج
          </button>
        </form>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-10">
        <div className="bg-card border border-border rounded-xl p-6 text-center">
          <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
            <FileText className="w-6 h-6 text-primary" />
          </div>
          <div className="text-3xl font-bold text-primary">{Number(stats.articles).toLocaleString("ar-SA")}</div>
          <div className="text-muted-foreground text-sm mt-1">فتوى</div>
        </div>
        <div className="bg-card border border-border rounded-xl p-6 text-center">
          <div className="w-12 h-12 bg-accent/20 rounded-full flex items-center justify-center mx-auto mb-3">
            <Tag className="w-6 h-6 text-accent" />
          </div>
          <div className="text-3xl font-bold text-accent">{Number(stats.categories).toLocaleString("ar-SA")}</div>
          <div className="text-muted-foreground text-sm mt-1">تصنيف</div>
        </div>
        <div className="bg-card border border-border rounded-xl p-6 text-center">
          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <BookOpen className="w-6 h-6 text-blue-600" />
          </div>
          <div className="text-3xl font-bold text-blue-600">{Number(stats.research).toLocaleString("ar-SA")}</div>
          <div className="text-muted-foreground text-sm mt-1">بحث</div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid md:grid-cols-2 gap-4">
        <Link
          href="/admin/settings"
          className="bg-card border border-border rounded-xl p-6 hover:border-primary hover:shadow-sm transition-all group"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center group-hover:bg-primary/20 transition-colors">
              <Settings className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h3 className="font-bold text-foreground">إعدادات الموقع</h3>
              <p className="text-muted-foreground text-sm mt-0.5">اسم الموقع، الوصف، معلومات التواصل</p>
            </div>
          </div>
        </Link>

        <Link
          href="/admin/import"
          className="bg-card border border-border rounded-xl p-6 hover:border-primary hover:shadow-sm transition-all group"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center group-hover:bg-green-200 transition-colors">
              <Database className="w-6 h-6 text-green-700" />
            </div>
            <div>
              <h3 className="font-bold text-foreground">استيراد البيانات</h3>
              <p className="text-muted-foreground text-sm mt-0.5">استيراد الفتاوى من قاعدة بيانات SQLite</p>
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
}
