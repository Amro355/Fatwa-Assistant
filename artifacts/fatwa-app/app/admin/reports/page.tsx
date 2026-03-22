import { getReports } from "@/lib/queries";
import Link from "next/link";
import { ChevronLeft, ExternalLink } from "lucide-react";
import MarkReviewedButton from "@/components/admin/MarkReviewedButton";

interface Props {
  searchParams: Promise<{ page?: string }>;
}

export default async function AdminReportsPage({ searchParams }: Props) {
  const { page } = await searchParams;
  const currentPage = Math.max(1, Number(page ?? 1));
  const limit = 50;
  const offset = (currentPage - 1) * limit;

  const { reports, total } = await getReports(limit, offset);
  const totalPages = Math.ceil(total / limit);

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin" className="text-muted-foreground hover:text-primary">
          <ChevronLeft className="w-4 h-4 rotate-180" />
        </Link>
        <h1 className="text-2xl font-bold">البلاغات المستلمة</h1>
        <span className="text-sm text-muted-foreground">({total.toLocaleString("ar")} بلاغ)</span>
      </div>

      {reports.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground border border-border rounded-xl">
          لا توجد بلاغات مستلمة حتى الآن.
        </div>
      ) : (
        <div className="space-y-3">
          {reports.map((report) => (
            <div
              key={report.id}
              className={`border border-border rounded-xl p-4 bg-card ${report.isReviewed ? "opacity-50" : ""}`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <p className="text-sm text-foreground mb-1 line-clamp-2">
                    {report.question ?? `فتوى رقم ${report.articleId}`}
                  </p>
                  <p className="text-xs text-destructive font-medium mt-1">السبب: {report.reason}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {report.createdAt
                      ? new Date(report.createdAt).toLocaleDateString("ar-SA")
                      : ""}
                    {report.isReviewed && <span className="mr-2 text-green-600 dark:text-green-400">✓ تمت المراجعة</span>}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {report.slug && (
                    <Link
                      href={`/fatwas/${report.slug}`}
                      target="_blank"
                      className="p-2 border border-border rounded-lg hover:bg-muted text-muted-foreground hover:text-primary"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </Link>
                  )}
                  {!report.isReviewed && <MarkReviewedButton reportId={report.id} />}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex gap-2 justify-center mt-6">
          {currentPage > 1 && (
            <Link href={`/admin/reports?page=${currentPage - 1}`} className="px-3 py-2 border border-border rounded-lg text-sm hover:bg-muted">
              السابق
            </Link>
          )}
          <span className="px-3 py-2 text-sm text-muted-foreground">{currentPage} / {totalPages}</span>
          {currentPage < totalPages && (
            <Link href={`/admin/reports?page=${currentPage + 1}`} className="px-3 py-2 border border-border rounded-lg text-sm hover:bg-muted">
              التالي
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
