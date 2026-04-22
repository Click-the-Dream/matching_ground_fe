import { fetchJson } from "@/lib/api/fetchJson";

export type SignupRequest = { email: string; password: string };
export type SignupResponse = { access_token: string; refresh_token?: string | null; token_type?: string };

export type VerifyRequest = { email: string; token: string };
export type VerifyResponse = { message?: string };

export type LoginRequest = { email: string; password: string };
export type LoginResponse = { access_token: string; refresh_token?: string | null; token_type?: string };

export async function signup(body: SignupRequest) {
  return await fetchJson<SignupResponse>("/api/v1/auth/signup", { method: "POST", body });
}

export async function verify(body: VerifyRequest) {
  return await fetchJson<VerifyResponse>("/api/v1/auth/verify", { method: "POST", body });
}

export async function login(body: LoginRequest) {
  return await fetchJson<LoginResponse>("/api/v1/auth/login", { method: "POST", body });
}
