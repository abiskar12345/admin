import type { Admin } from "../types/auth";
import type {
  IAdminLoginPayload,
  IAdminLoginResponse,
  IAdminSession,
} from "../types/user";
import { ADMIN_API_URL } from "./api";

export function isAdmin(value: unknown): value is Admin {
  const admin = value as Partial<Admin> | null;
  return !!admin && Number.isInteger(admin.id) &&
    typeof admin.name === "string" && typeof admin.email === "string" &&
    (admin.role === "admin" || admin.role === "super_admin");
}

export async function login(
  credentials: IAdminLoginPayload,
): Promise<IAdminSession> {
  const response = await fetch(`${ADMIN_API_URL}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: credentials.email.trim(),
      password: credentials.password,
    }),
  });

  const result: IAdminLoginResponse | { status?: "error"; message?: string } | null =
    await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(result?.message ?? "Admin sign in failed.");
  }

  const admin = result?.status === "success" ? result.admin : null;
  const token = admin?.accessToken;
  if (!isAdmin(admin) || typeof token !== "string" || !token.trim()) {
    throw new Error("The server returned an invalid admin session.");
  }

  return admin;
}
