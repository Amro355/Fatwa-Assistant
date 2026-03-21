import { adminLogin } from "@/lib/actions";
import { isAdminAuthenticated } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Lock } from "lucide-react";

interface Props {
  searchParams: Promise<{ error?: string }>;
}

export default async function AdminLoginPage({ searchParams }: Props) {
  const isAuth = await isAdminAuthenticated();
  if (isAuth) redirect("/admin");

  const { error } = await searchParams;
  const errorMsg =
    error === "1"
      ? "كلمة المرور للمسؤول غير مضبوطة"
      : error === "2"
        ? "كلمة المرور غير صحيحة"
        : null;

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted px-4">
      <div className="bg-card border border-border rounded-2xl shadow-lg p-8 w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <Lock className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">لوحة الإدارة</h1>
          <p className="text-muted-foreground text-sm mt-1">أدخل كلمة المرور للمتابعة</p>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 bg-destructive/10 border border-destructive/30 rounded-lg text-destructive text-sm text-center">
            {errorMsg}
          </div>
        )}

        <form action={adminLogin} className="space-y-4">
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-foreground mb-1">
              كلمة المرور
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="••••••••"
              className="w-full border border-border rounded-xl px-4 py-3 bg-background text-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-primary text-white py-3 rounded-xl font-semibold hover:bg-primary/90 transition-colors"
          >
            تسجيل الدخول
          </button>
        </form>
      </div>
    </div>
  );
}
