export const ADMIN_API_URL = import.meta.env.VITE_API_BASE_URL?.trim().replace(/\/+$/, "");

if (!ADMIN_API_URL) {
  throw new Error("Set VITE_API_BASE_URL in src/.env to the admin API URL.");
}

export const API_BASE_URL = ADMIN_API_URL.replace(/\/admin$/, "");
