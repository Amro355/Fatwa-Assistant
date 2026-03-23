import { getStats } from "@/lib/queries";
import { hasNonStandardSlugs } from "@/lib/server-actions";
import Link from "next/link";
import { BookOpen, Tag, FileText, Settings, Database, Flag, FolderTree, ScrollText, BookMarked } from "lucide-react";
import SeedButton from "@/components/admin/SeedButton";
import FixSlugsButton from "@/components/admin/FixSlugsButton";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const [stats, hasBadSlugs] = await Promise.all([getStats(), hasNonStandardSlugs()]);
  const isEmpty = Number(stats.articles) === 0;

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">لوحة الإدارة</h1>
        <p className="text-muted-foreground mt-1">مرحباً بك في لوحة تحكم الموسوعة</p>
      </div>

      {isEmpty && <SeedButton />}
      {!isEmpty && hasBadSlugs && <FixSlugsButton />}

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
          <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-3">
            <BookOpen className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">{Number(stats.research).toLocaleString("ar-SA")}</div>
          <div className="text-muted-foreground text-sm mt-1">بحث</div>
        </div>
      </div>

      {/* Reports alert */}
      {Number(stats.reports) > 0 && (
        <div className="mb-6 flex items-center gap-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4 text-amber-800 dark:text-amber-400">
          <Flag className="w-5 h-5 shrink-0" />
          <span className="text-sm">
            يوجد <strong>{Number(stats.reports).toLocaleString("ar-SA")}</strong> بلاغ — <Link href="/admin/reports" className="underline">مراجعتها</Link>
          </span>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-4">
        <Link
          href="/admin/categories"
          className="bg-card border border-border rounded-xl p-6 hover:border-primary hover:shadow-sm transition-all group"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-accent/10 rounded-xl flex items-center justify-center group-hover:bg-accent/20 transition-colors">
              <FolderTree className="w-6 h-6 text-accent" />
            </div>
            <div>
              <h3 className="font-bold text-foreground">إدارة التصنيفات</h3>
              <p className="text-muted-foreground text-sm mt-0.5">عرض وحذف التصنيفات</p>
            </div>
          </div>
        </Link>

        <Link
          href="/admin/articles"
          className="bg-card border border-border rounded-xl p-6 hover:border-primary hover:shadow-sm transition-all group"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center group-hover:bg-primary/20 transition-colors">
              <FileText className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h3 className="font-bold text-foreground">إدارة الفتاوى</h3>
              <p className="text-muted-foreground text-sm mt-0.5">نشر وإخفاء الفتاوى</p>
            </div>
          </div>
        </Link>

        <Link
          href="/admin/research"
          className="bg-card border border-border rounded-xl p-6 hover:border-primary hover:shadow-sm transition-all group"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center group-hover:bg-blue-200 dark:group-hover:bg-blue-900/50 transition-colors">
              <ScrollText className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h3 className="font-bold text-foreground">إدارة الأبحاث</h3>
              <p className="text-muted-foreground text-sm mt-0.5">إضافة وتعديل وحذف الأبحاث</p>
            </div>
          </div>
        </Link>

        <Link
          href="/admin/books"
          className="bg-card border border-border rounded-xl p-6 hover:border-primary hover:shadow-sm transition-all group"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/30 rounded-xl flex items-center justify-center group-hover:bg-amber-200 dark:group-hover:bg-amber-900/50 transition-colors">
              <BookMarked className="w-6 h-6 text-amber-700 dark:text-amber-400" />
            </div>
            <div>
              <h3 className="font-bold text-foreground">كتب الشيخ</h3>
              <p className="text-muted-foreground text-sm mt-0.5">إضافة وتعديل وحذف كتب الشيخ</p>
            </div>
          </div>
        </Link>

        <Link
          href="/admin/reports"
          className="bg-card border border-border rounded-xl p-6 hover:border-primary hover:shadow-sm transition-all group"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/30 rounded-xl flex items-center justify-center group-hover:bg-amber-200 dark:group-hover:bg-amber-900/50 transition-colors">
              <Flag className="w-6 h-6 text-amber-700 dark:text-amber-400" />
            </div>
            <div>
              <h3 className="font-bold text-foreground">البلاغات</h3>
              <p className="text-muted-foreground text-sm mt-0.5">مراجعة البلاغات المستلمة من المستخدمين</p>
            </div>
          </div>
        </Link>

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
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center group-hover:bg-green-200 dark:group-hover:bg-green-900/50 transition-colors">
              <Database className="w-6 h-6 text-green-700 dark:text-green-400" />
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
