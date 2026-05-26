import { ok } from "@/lib/api-response";
import { AUTH_COOKIE } from "@/lib/auth/session";

export async function POST() {
  const response = ok({}, "Logged out.");
  response.cookies.set(AUTH_COOKIE, "", { path: "/", maxAge: 0 });
  return response;
}
