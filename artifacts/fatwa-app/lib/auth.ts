import { cookies } from "next/headers";
import { createHash } from "crypto";

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_token")?.value;
  if (!token) return false;

  const adminPassword = process.env.ADMIN_PASSWORD || "admin123";
  const expectedHash = createHash("sha256").update(adminPassword).digest("hex");
  return token === expectedHash;
}
