import { isAdminAuthenticated } from "@/lib/auth";
import Link from "next/link";
import { adminLogout } from "@/lib/actions";
import {
  LayoutDashboard,
  BookOpen,
  FolderTree,
  Upload,
  BarChart2,
  Settings,
  LogOut,
  ScrollText,
  BookMarked,
} from "lucide-react";

const navLinks = [
  { href: "/admin", label: "لوحة التحكم", icon: LayoutDashboard },
  { href: "/admin/articles", label: "الفتاوى", icon: BookOpen },
  { href: "/admin/research", label: "الأبحاث", icon: ScrollText },
  { href: "/admin/books", label: "كتب الشيخ", icon: BookMarked },
  { href: "/admin/categories", label: "التصنيفات", icon: FolderTree },
  { href: "/admin/import", label: "استيراد البيانات", icon: Upload },
  { href: "/admin/reports", label: "التقارير", icon: BarChart2 },
  { href: "/admin/settings", label: "الإعدادات", icon: Settings },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const isAuth = await isAdminAuthenticated();

  if (!isAuth) {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen bg-muted/30">
      <aside className="w-64 shrink-0 bg-background border-l border-border flex flex-col">
        <div className="p-5 border-b border-border">
          <p className="text-xs text-muted-foreground">لوحة إدارة الموسوعة</p>
          <p className="font-bold text-lg mt-1">موسوعة الفتاوى</p>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {navLinks.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-foreground hover:bg-primary/10 hover:text-primary transition-colors"
            >
              <Icon className="w-4 h-4 shrink-0" />
              {label}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-border">
          <form action={adminLogout}>
            <button
              type="submit"
              className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              تسجيل الخروج
            </button>
          </form>
        </div>
      </aside>
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
}
