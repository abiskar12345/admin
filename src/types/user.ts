export type IAdminRole = "admin" | "super_admin";

export interface IAdminUser {
  id: number;
  name: string;
  email: string;
  role: IAdminRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface IAdminLoginPayload {
  email: string;
  password: string;
}

export interface IAdminSession {
  id: number;
  name: string;
  email: string;
  role: IAdminRole;
  accessToken: string;
}

export interface IAdminLoginResponse {
  status: "success";
  message: string;
  admin: IAdminSession;
}

export interface IAdminUsersResponse {
  status: "success";
  data: IAdminUser[];
}