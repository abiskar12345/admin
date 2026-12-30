import type { IAdminLoginPayload, IAdminSession } from "./user";

export interface User {
  id: number;
  name: string;
  gender: "Male" | "Female" | "Others";
  phone_no: string;
  password: string;
  email: string;
  token?: string | null;
  otp?: string | null;
  is_verified: boolean;
  is_deleted: boolean;
}

export interface LoginCredentials extends IAdminLoginPayload {
  rememberMe?: boolean;
}

export type Admin = Omit<IAdminSession, "accessToken">;

export interface StoredAuth {
  user: Admin;
  token: string;
}
