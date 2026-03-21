import Link from "next/link";
import { Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-24 text-center">
      <div className="text-8xl font-bold text-primary/20 mb-4">٤٠٤</div>
      <h1 className="text-3xl font-bold text-foreground mb-4">الصفحة غير موجودة</h1>
      <p className="text-muted-foreground mb-8">عذراً، الصفحة التي تبحث عنها غير موجودة أو تم نقلها.</p>
      <Link
        href="/"
        className="bg-primary text-white px-8 py-3 rounded-full font-medium hover:bg-primary/90 transition-colors inline-flex items-center gap-2"
      >
        <Home className="w-4 h-4" />
        العودة للرئيسية
      </Link>
    </div>
  );
}
