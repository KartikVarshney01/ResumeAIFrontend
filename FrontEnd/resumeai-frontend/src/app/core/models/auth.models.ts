export interface User {
  userId: number;
  fullName: string;
  email: string;
  phone?: string;
  role: string;
  subscriptionPlan: string;
  isActive: boolean;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  phone?: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  userId: number;
  plan: string;
}