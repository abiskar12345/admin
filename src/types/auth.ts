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

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface AuthResponse {
  user: User;
  token: string;
}
