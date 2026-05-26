import { NextRequest } from "next/server";
import { ZodError } from "zod";
import { fail, ok, validationError } from "@/lib/api-response";
import { getRequestUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { fallbackColleges } from "@/services/fallback-college-service";
import { isDemoMode, removeDemoCollege, saveDemoCollege } from "@/services/demo-auth-service";
import { deleteSavedCollegeQuerySchema, saveCollegeSchema } from "@/validators/save";

export async function POST(request: NextRequest) {
  try {
    const user = getRequestUser(request);
    if (!user) return fail("Please log in to save colleges.", 401);

    const payload = saveCollegeSchema.parse(await request.json());
    if (isDemoMode()) {
      const college = fallbackColleges.find((item) => item.id === payload.collegeId);
      if (!college) return fail("College not found.", 404);
      saveDemoCollege(user.id, payload.collegeId);
      return ok({ collegeId: payload.collegeId }, "College saved.");
    }

    const college = await prisma.college.findUnique({ where: { id: payload.collegeId }, select: { id: true } });
    if (!college) return fail("College not found.", 404);

    await prisma.savedCollege.upsert({
      where: { userId_collegeId: { userId: user.id, collegeId: payload.collegeId } },
      update: {},
      create: { userId: user.id, collegeId: payload.collegeId }
    });

    return ok({ collegeId: payload.collegeId }, "College saved.");
  } catch (error) {
    if (error instanceof ZodError) return validationError(error);
    return fail("Unable to save college.", 500);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = getRequestUser(request);
    if (!user) return fail("Please log in to manage saved colleges.", 401);

    const payload = deleteSavedCollegeQuerySchema.parse(Object.fromEntries(request.nextUrl.searchParams));
    if (isDemoMode()) {
      removeDemoCollege(user.id, payload.collegeId);
      return ok({ collegeId: payload.collegeId }, "College removed.");
    }

    await prisma.savedCollege.deleteMany({ where: { userId: user.id, collegeId: payload.collegeId } });

    return ok({ collegeId: payload.collegeId }, "College removed.");
  } catch (error) {
    if (error instanceof ZodError) return validationError(error);
    return fail("Unable to remove saved college.", 500);
  }
}
