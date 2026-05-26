import { ZodError } from "zod";
import { fail, ok, validationError } from "@/lib/api-response";
import { authCookieOptions, AUTH_COOKIE } from "@/lib/auth/session";
import { signAuthToken } from "@/lib/auth/token";
import { demoLogin, isDemoMode } from "@/services/demo-auth-service";
import { loginSchema } from "@/validators/auth";

export async function POST(request: Request) {
  try {
    const payload = loginSchema.parse(await request.json());
    if (isDemoMode()) {
      const user = demoLogin(payload.email, payload.password);
      if (!user) return fail("Invalid email or password.", 401);

      const response = ok({ user }, "Logged in.");
      response.cookies.set(AUTH_COOKIE, signAuthToken(user), authCookieOptions);
      return response;
    }

    const [{ prisma }, { verifyPassword }] = await Promise.all([import("@/lib/prisma"), import("@/lib/auth/password")]);
    const user = await prisma.user.findUnique({ where: { email: payload.email } });
    if (!user || !(await verifyPassword(payload.password, user.hashedPassword))) {
      return fail("Invalid email or password.", 401);
    }

    const sessionUser = { id: user.id, name: user.name, email: user.email };
    const response = ok({ user: sessionUser }, "Logged in.");
    response.cookies.set(AUTH_COOKIE, signAuthToken(sessionUser), authCookieOptions);
    return response;
  } catch (error) {
    if (error instanceof ZodError) return validationError(error);
    return fail("Unable to log in.", 500);
  }
}
