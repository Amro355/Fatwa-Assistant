import { NextRequest, NextResponse } from "next/server";
import { submitReport } from "@/lib/queries";

export async function POST(request: NextRequest) {
  try {
    const { articleId, reason } = await request.json();
    if (!articleId || !reason?.trim()) {
      return NextResponse.json({ error: "بيانات غير صحيحة" }, { status: 400 });
    }
    await submitReport(Number(articleId), String(reason).trim());
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "حدث خطأ" }, { status: 500 });
  }
}
