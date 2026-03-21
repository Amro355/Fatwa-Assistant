import { NextRequest, NextResponse } from "next/server";
import { markReportReviewed } from "@/lib/queries";
import { cookies } from "next/headers";
import { createHash } from "crypto";

async function isAdmin(): Promise<boolean> {
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) return false;
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_token")?.value;
  if (!token) return false;
  return token === createHash("sha256").update(adminPassword).digest("hex");
}

export async function POST(request: NextRequest) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }
  const { id } = await request.json();
  if (!id) return NextResponse.json({ error: "معرف مفقود" }, { status: 400 });
  await markReportReviewed(Number(id));
  return NextResponse.json({ success: true });
}
