import Link from "next/link";

interface FooterProps {
  siteName: string;
  disclaimer?: string;
}

export default function Footer({ siteName, disclaimer }: FooterProps) {
  return (
    <footer className="bg-gray-900 dark:bg-card border-t-0 dark:border-t dark:border-border text-white dark:text-foreground mt-16">
      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          <div>
            <h3 className="font-bold text-lg mb-3 text-accent">{siteName}</h3>
            <p className="text-gray-400 dark:text-muted-foreground text-sm leading-relaxed">
              {disclaimer || "هذا التطبيق يعرض الفتاوى من مصادر مخزنة في قاعدة البيانات، ولا ينشئ فتاوى جديدة تلقائياً."}
            </p>
          </div>
          <div>
            <h3 className="font-bold text-lg mb-3">روابط سريعة</h3>
            <ul className="space-y-2 text-sm text-gray-400 dark:text-muted-foreground">
              <li><Link href="/" className="hover:text-white dark:hover:text-foreground transition-colors">الرئيسية</Link></li>
              <li><Link href="/categories" className="hover:text-white dark:hover:text-foreground transition-colors">التصنيفات</Link></li>
              <li><Link href="/search" className="hover:text-white dark:hover:text-foreground transition-colors">البحث في الفتاوى</Link></li>
              <li><Link href="/research" className="hover:text-white dark:hover:text-foreground transition-colors">الأبحاث الإسلامية</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-bold text-lg mb-3">تواصل معنا</h3>
            <p className="text-gray-400 dark:text-muted-foreground text-sm">
              هذا الموقع للأغراض التعليمية والمعلوماتية فقط.
            </p>
          </div>
        </div>
        <div className="border-t border-gray-800 dark:border-border pt-6 text-center text-xs text-gray-500 dark:text-muted-foreground">
          <p>جميع الحقوق محفوظة &copy; {new Date().getFullYear()} {siteName}</p>
        </div>
      </div>
    </footer>
  );
}
