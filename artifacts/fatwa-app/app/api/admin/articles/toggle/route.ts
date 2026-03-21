import { NextRequest, NextResponse } from "next/server";
import { toggleArticleDisabled, toggleArticlePublished } from "@/lib/queries";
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
  const { id, field, value } = await request.json();
  if (!id || !field) return NextResponse.json({ error: "بيانات ناقصة" }, { status: 400 });

  if (field === "disabled") {
    await toggleArticleDisabled(Number(id), Boolean(value));
  } else if (field === "published") {
    await toggleArticlePublished(Number(id), Boolean(value));
  } else {
    return NextResponse.json({ error: "حقل غير معروف" }, { status: 400 });
  }

  return NextResponse.json({ success: true });
}
