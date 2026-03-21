import { isAdminAuthenticated } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getSettings } from "@/lib/queries";
import { db, settingsTable } from "@/lib/db";
import { eq } from "drizzle-orm";
import Link from "next/link";
import { ChevronLeft, Save } from "lucide-react";
import { revalidatePath } from "next/cache";

async function saveSettings(formData: FormData) {
  "use server";
  const keys = [
    "site_name",
    "description",
    "disclaimer",
    "contact_email",
    "contact_phone",
    "contact_website",
    "social_facebook",
    "social_twitter",
  ];
  for (const key of keys) {
    const value = formData.get(key) as string | null;
    if (value !== null) {
      const existing = await db.select().from(settingsTable).where(eq(settingsTable.key, key)).limit(1);
      if (existing.length > 0) {
        await db.update(settingsTable).set({ value, updatedAt: new Date() }).where(eq(settingsTable.key, key));
      } else {
        await db.insert(settingsTable).values({ key, value });
      }
    }
  }
  revalidatePath("/");
  revalidatePath("/admin/settings");
  revalidatePath("/contact");
}

export default async function AdminSettingsPage() {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) redirect("/admin/login");

  const settings = await getSettings();

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="flex items-center gap-2 text-muted-foreground mb-6 text-sm">
        <Link href="/admin" className="hover:text-primary transition-colors">لوحة الإدارة</Link>
        <ChevronLeft className="w-4 h-4" />
        <span className="text-foreground font-medium">إعدادات الموقع</span>
      </div>

      <h1 className="text-3xl font-bold mb-8">إعدادات الموقع</h1>

      <form action={saveSettings} className="space-y-6">
        <div className="bg-card border border-border rounded-xl p-6 space-y-5">
          <h2 className="font-bold text-lg border-b border-border pb-3">المعلومات الأساسية</h2>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">اسم الموقع</label>
            <input
              name="site_name"
              defaultValue={settings.site_name ?? ""}
              placeholder="موسوعة الفتاوى الإسلامية"
              className="w-full border border-border rounded-xl px-4 py-3 bg-background text-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">وصف الموقع</label>
            <textarea
              name="description"
              defaultValue={settings.description ?? ""}
              placeholder="مرجع شامل للفتاوى الإسلامية..."
              rows={3}
              className="w-full border border-border rounded-xl px-4 py-3 bg-background text-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">إخلاء المسؤولية (يظهر في التذييل)</label>
            <textarea
              name="disclaimer"
              defaultValue={settings.disclaimer ?? ""}
              placeholder="هذا التطبيق يعرض الفتاوى من مصادر مخزنة في قاعدة البيانات، ولا ينشئ فتاوى جديدة تلقائياً."
              rows={3}
              className="w-full border border-border rounded-xl px-4 py-3 bg-background text-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 resize-none"
            />
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl p-6 space-y-5">
          <h2 className="font-bold text-lg border-b border-border pb-3">معلومات التواصل</h2>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">البريد الإلكتروني</label>
            <input
              name="contact_email"
              type="email"
              defaultValue={settings.contact_email ?? ""}
              placeholder="info@example.com"
              className="w-full border border-border rounded-xl px-4 py-3 bg-background text-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">رقم الهاتف</label>
            <input
              name="contact_phone"
              defaultValue={settings.contact_phone ?? ""}
              placeholder="+966 5x xxx xxxx"
              className="w-full border border-border rounded-xl px-4 py-3 bg-background text-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">الموقع الإلكتروني</label>
            <input
              name="contact_website"
              defaultValue={settings.contact_website ?? ""}
              placeholder="https://example.com"
              className="w-full border border-border rounded-xl px-4 py-3 bg-background text-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl p-6 space-y-5">
          <h2 className="font-bold text-lg border-b border-border pb-3">روابط التواصل الاجتماعي</h2>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">رابط فيسبوك</label>
            <input
              name="social_facebook"
              defaultValue={settings.social_facebook ?? ""}
              placeholder="https://facebook.com/..."
              className="w-full border border-border rounded-xl px-4 py-3 bg-background text-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">رابط تويتر / X</label>
            <input
              name="social_twitter"
              defaultValue={settings.social_twitter ?? ""}
              placeholder="https://twitter.com/..."
              className="w-full border border-border rounded-xl px-4 py-3 bg-background text-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </div>

        <button
          type="submit"
          className="bg-primary text-white px-8 py-3 rounded-xl font-semibold hover:bg-primary/90 transition-colors flex items-center gap-2"
        >
          <Save className="w-4 h-4" />
          حفظ الإعدادات
        </button>
      </form>
    </div>
  );
}
