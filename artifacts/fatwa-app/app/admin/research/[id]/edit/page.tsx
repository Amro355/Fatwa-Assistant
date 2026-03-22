import { isAdminAuthenticated } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { db, researchDocumentsTable, eq } from "@/lib/db";
import ResearchForm from "@/components/admin/ResearchForm";

export const dynamic = "force-dynamic";

export default async function EditResearchPage({ params }: { params: Promise<{ id: string }> }) {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) redirect("/admin/login");

  const { id } = await params;
  const numId = Number(id);
  if (isNaN(numId)) notFound();

  const results = await db
    .select()
    .from(researchDocumentsTable)
    .where(eq(researchDocumentsTable.id, numId))
    .limit(1);

  if (!results.length) notFound();
  const doc = results[0];

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin/research" className="text-muted-foreground hover:text-primary transition-colors">
          <ChevronLeft className="w-4 h-4 rotate-180" />
        </Link>
        <h1 className="text-2xl font-bold">تعديل البحث</h1>
      </div>

      <ResearchForm mode="edit" document={doc} />
    </div>
  );
}
