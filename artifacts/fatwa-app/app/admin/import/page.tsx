import { isAdminAuthenticated } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import ImportWizard from "@/components/admin/ImportWizard";
import ClearDataButton from "@/components/admin/ClearDataButton";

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

      <h1 className="text-3xl font-bold mb-2">معالج الاستيراد</h1>
      <p className="text-muted-foreground mb-8">استيراد الفتاوى من ملف قاعدة بيانات SQLite</p>

      <div className="space-y-8">
        <ClearDataButton />
        <div>
          <h2 className="text-xl font-bold mb-4">استيراد ملف جديد</h2>
          <ImportWizard />
        </div>
      </div>
    </div>
  );
}
