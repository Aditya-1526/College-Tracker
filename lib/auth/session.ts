import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import { verifyAuthToken, type AuthUser } from "./token";

export const AUTH_COOKIE = "campuscompass_session";

export function getCurrentUser(): AuthUser | null {
  const token = cookies().get(AUTH_COOKIE)?.value;
  if (!token) return null;
  return verifyAuthToken(token);
}

export function getRequestUser(request: NextRequest): AuthUser | null {
  const token = request.cookies.get(AUTH_COOKIE)?.value;
  if (!token) return null;
  return verifyAuthToken(token);
}

export const authCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 60 * 60 * 24 * 7
};
