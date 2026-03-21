import { NextRequest, NextResponse } from "next/server";
import { getArticlesByIds } from "@/lib/queries";

export async function GET(request: NextRequest) {
  const idsParam = request.nextUrl.searchParams.get("ids");
  if (!idsParam) return NextResponse.json([]);

  const ids = idsParam.split(",").map(Number).filter((n) => !isNaN(n) && n > 0).slice(0, 100);
  if (ids.length === 0) return NextResponse.json([]);

  const articles = await getArticlesByIds(ids);
  return NextResponse.json(articles.map((a) => ({ id: a.id, question: a.question, slug: a.slug })));
}
