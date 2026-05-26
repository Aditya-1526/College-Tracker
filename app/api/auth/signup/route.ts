import { ZodError } from "zod";
import { fail, ok, validationError } from "@/lib/api-response";
import { authCookieOptions, AUTH_COOKIE } from "@/lib/auth/session";
import { signAuthToken } from "@/lib/auth/token";
import { demoSignup, demoUserExists, isDemoMode } from "@/services/demo-auth-service";
import { signupSchema } from "@/validators/auth";

export async function POST(request: Request) {
  try {
    const payload = signupSchema.parse(await request.json());
    if (isDemoMode()) {
      if (demoUserExists(payload.email)) return fail("An account with this email already exists.", 409);
      const user = demoSignup(payload.name, payload.email, payload.password);
      if (!user) return fail("An account with this email already exists.", 409);

      const response = ok({ user }, "Account created.", 201);
      response.cookies.set(AUTH_COOKIE, signAuthToken(user), authCookieOptions);
      return response;
    }

    const [{ prisma }, { hashPassword }] = await Promise.all([import("@/lib/prisma"), import("@/lib/auth/password")]);
    const existing = await prisma.user.findUnique({ where: { email: payload.email }, select: { id: true } });
    if (existing) return fail("An account with this email already exists.", 409);

    const user = await prisma.user.create({
      data: {
        name: payload.name,
        email: payload.email,
        hashedPassword: await hashPassword(payload.password)
      },
      select: { id: true, name: true, email: true }
    });

    const response = ok({ user }, "Account created.", 201);
    response.cookies.set(AUTH_COOKIE, signAuthToken(user), authCookieOptions);
    return response;
  } catch (error) {
    if (error instanceof ZodError) return validationError(error);
    return fail("Unable to create account.", 500);
  }
}
