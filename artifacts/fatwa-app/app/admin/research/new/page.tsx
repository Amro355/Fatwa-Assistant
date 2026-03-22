import { isAdminAuthenticated } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import ResearchForm from "@/components/admin/ResearchForm";

export default async function NewResearchPage() {
  const isAuth = await isAdminAuthenticated();
  if (!isAuth) redirect("/admin/login");

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin/research" className="text-muted-foreground hover:text-primary transition-colors">
          <ChevronLeft className="w-4 h-4 rotate-180" />
        </Link>
        <h1 className="text-2xl font-bold">إضافة بحث جديد</h1>
      </div>

      <ResearchForm mode="create" />
    </div>
  );
}
