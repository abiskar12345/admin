import type { AuthResponse, LoginCredentials, User } from "../types/auth";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL as string | undefined;

const DEMO_EMAIL =
  (import.meta.env.VITE_DEMO_EMAIL as string | undefined) ?? "admin@example.com";
const DEMO_PASSWORD =
  (import.meta.env.VITE_DEMO_PASSWORD as string | undefined) ?? "password123";

const DEMO_USER: User = {
  id: "1",
  email: DEMO_EMAIL,
  name: "Admin User",
};

function createDemoAuthResponse(email: string): AuthResponse {
  return {
    user: { ...DEMO_USER, email },
    token: `demo-token-${crypto.randomUUID()}`,
  };
}

async function loginWithApi(
  credentials: LoginCredentials,
): Promise<AuthResponse> {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: credentials.email,
      password: credentials.password,
    }),
  });

  if (!response.ok) {
    const message =
      (await response.json().catch(() => null))?.message ??
      "Invalid email or password";
    throw new Error(message);
  }

  return response.json();
}

function loginWithDemo(credentials: LoginCredentials): AuthResponse {
  const email = credentials.email.trim().toLowerCase();
  const password = credentials.password;

  if (email !== DEMO_EMAIL.toLowerCase() || password !== DEMO_PASSWORD) {
    throw new Error("Invalid email or password");
  }

  return createDemoAuthResponse(email);
}

export async function login(
  credentials: LoginCredentials,
): Promise<AuthResponse> {
  if (API_BASE_URL) {
    return loginWithApi(credentials);
  }

  await new Promise((resolve) => setTimeout(resolve, 400));
  return loginWithDemo(credentials);
}

export async function fetchCurrentUser(token: string): Promise<User> {
  if (API_BASE_URL) {
    const response = await fetch(`${API_BASE_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!response.ok) {
      throw new Error("Session expired");
    }

    return response.json();
  }

  const stored = localStorage.getItem("auth_user") ?? sessionStorage.getItem("auth_user");
  if (!stored) {
    throw new Error("Session expired");
  }

  return JSON.parse(stored) as User;
}
