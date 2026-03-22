export const dynamic = "force-dynamic";

import { getResearchDocuments } from "@/lib/queries";
import { isAdminAuthenticated } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, Plus, ScrollText, Pencil } from "lucide-react";
import DeleteResearchButton from "@/components/admin/DeleteResearchButton";

export default async function AdminResearchPage() {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) redirect("/admin/login");

  const documents = await getResearchDocuments();

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="flex items-center gap-3 mb-6 flex-wrap">
        <Link href="/admin" className="text-muted-foreground hover:text-primary transition-colors">
          <ChevronLeft className="w-4 h-4 rotate-180" />
        </Link>
        <h1 className="text-2xl font-bold flex-1">إدارة الأبحاث</h1>
        <Link
          href="/admin/research/new"
          className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-primary/90 transition-colors"
        >
          <Plus className="w-4 h-4" />
          بحث جديد
        </Link>
      </div>

      {documents.length === 0 ? (
        <div className="text-center py-20 border border-border rounded-xl text-muted-foreground">
          <ScrollText className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>لا توجد أبحاث بعد</p>
          <Link href="/admin/research/new" className="mt-4 inline-block text-primary text-sm hover:underline">
            أضف أول بحث
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {documents.map((doc) => (
            <div
              key={doc.id}
              className="bg-card border border-border rounded-xl p-4 flex items-start justify-between gap-4"
            >
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-foreground truncate">{doc.title}</p>
                <p className="text-muted-foreground text-sm mt-1 line-clamp-2">
                  {doc.content.substring(0, 150)}…
                </p>
                <p className="text-xs text-muted-foreground/60 mt-1 font-mono">{doc.slug}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Link
                  href={`/admin/research/${doc.id}/edit`}
                  className="flex items-center gap-1.5 px-3 py-2 border border-border rounded-lg text-sm hover:bg-muted hover:border-primary transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  تعديل
                </Link>
                <DeleteResearchButton id={doc.id} title={doc.title} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
