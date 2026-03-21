"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHash } from "crypto";

export async function adminLogin(formData: FormData) {
  const password = formData.get("password") as string;

  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) {
    return { error: "كلمة المرور للمسؤول غير مضبوطة. يرجى التواصل مع المسؤول التقني." };
  }

  const hash = createHash("sha256").update(password).digest("hex");
  const expectedHash = createHash("sha256").update(adminPassword).digest("hex");

  if (hash !== expectedHash) {
    return { error: "كلمة المرور غير صحيحة" };
  }

  const cookieStore = await cookies();
  cookieStore.set("admin_token", hash, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7,
  });

  redirect("/admin");
}

export async function adminLogout() {
  const cookieStore = await cookies();
  cookieStore.delete("admin_token");
  redirect("/admin/login");
}
