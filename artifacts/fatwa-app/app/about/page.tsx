import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Shield, Database, Search } from "lucide-react";

export const metadata: Metadata = {
  title: "عن الموسوعة",
  description: "تعرف على موسوعة الفتاوى الإسلامية",
};

export default function AboutPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-foreground mb-4">عن الموسوعة</h1>
      <p className="text-muted-foreground text-lg mb-10 leading-relaxed">
        موسوعة الفتاوى الإسلامية مرجع شامل للفتاوى الإسلامية المصنفة، تتيح للباحثين والمسلمين
        الوصول السريع إلى الفتاوى المحفوظة في قاعدة البيانات.
      </p>

      <div className="grid md:grid-cols-2 gap-6 mb-12">
        {[
          {
            icon: BookOpen,
            title: "أكثر من 4,000 فتوى",
            desc: "فتاوى مصنفة ومرتبة في تصنيفات فقهية واضحة.",
          },
          {
            icon: Search,
            title: "بحث متقدم",
            desc: "بحث نصي كامل بالعربية للوصول الفوري إلى ما تحتاج.",
          },
          {
            icon: Database,
            title: "بيانات موثوقة",
            desc: "الفتاوى مستخرجة من مصادر محفوظة ومراجعة.",
          },
          {
            icon: Shield,
            title: "لا فتاوى آلية",
            desc: "الموسوعة تعرض فقط ما هو مخزون — لا تولد فتاوى بالذكاء الاصطناعي.",
          },
        ].map(({ icon: Icon, title, desc }) => (
          <div key={title} className="border border-border rounded-xl p-6 bg-card">
            <Icon className="w-8 h-8 text-primary mb-3" />
            <h3 className="font-semibold text-foreground mb-2">{title}</h3>
            <p className="text-muted-foreground text-sm leading-relaxed">{desc}</p>
          </div>
        ))}
      </div>

      <div className="bg-primary/5 border border-primary/20 rounded-xl p-6 text-sm text-muted-foreground leading-relaxed">
        <p className="font-semibold text-foreground mb-2">إخلاء مسؤولية</p>
        <p>
          هذا التطبيق يعرض الفتاوى من مصادر مخزنة في قاعدة البيانات، ولا ينشئ فتاوى جديدة تلقائياً.
          يُنصح بمراجعة أهل العلم المتخصصين في المسائل الشرعية الدقيقة.
        </p>
      </div>

      <div className="mt-8 flex gap-4">
        <Link href="/fatwas" className="px-5 py-2.5 bg-primary text-white rounded-lg hover:opacity-90 text-sm">
          استعراض الفتاوى
        </Link>
        <Link href="/contact" className="px-5 py-2.5 border border-border rounded-lg hover:bg-muted text-sm">
          تواصل معنا
        </Link>
      </div>

      {/* Font rendering test for U+FDFA ﷺ */}
      <div className="mt-10 border border-border rounded-xl overflow-hidden">
        <div className="bg-muted px-5 py-3 border-b border-border">
          <p className="text-sm font-semibold text-foreground">اختبار رسم الرمز ﷺ (U+FDFA)</p>
          <p className="text-xs text-muted-foreground mt-0.5">Scheherazade New + Cairo font stack</p>
        </div>
        <div className="p-5 space-y-5">
          {(["رسول الله ﷺ", "قال رسول الله ﷺ", "صلى الله على نبينا محمد ﷺ"] as const).map((sample, i) => (
            <div key={i} className="flex items-start gap-3">
              <span className="text-xs text-muted-foreground mt-1.5 shrink-0">{i + 1}.</span>
              <p className="arabic-content text-xl text-foreground leading-relaxed">{sample}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
