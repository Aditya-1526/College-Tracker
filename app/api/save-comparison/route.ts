import { NextRequest } from "next/server";
import { ZodError } from "zod";
import { fail, ok, validationError } from "@/lib/api-response";
import { getRequestUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { fallbackColleges } from "@/services/fallback-college-service";
import { isDemoMode, saveDemoComparison } from "@/services/demo-auth-service";
import { saveComparisonSchema } from "@/validators/save";

export async function POST(request: NextRequest) {
  try {
    const user = getRequestUser(request);
    if (!user) return fail("Please log in to save comparisons.", 401);

    const payload = saveComparisonSchema.parse(await request.json());
    if (isDemoMode()) {
      const colleges = fallbackColleges.filter((college) => payload.selectedCollegeIds.includes(college.id));
      if (colleges.length !== payload.selectedCollegeIds.length) {
        return fail("One or more selected colleges were not found.", 404);
      }

      const comparison = saveDemoComparison(user.id, payload.selectedCollegeIds);
      return ok({ comparison }, "Comparison saved.", 201);
    }

    const colleges = await prisma.college.findMany({
      where: { id: { in: payload.selectedCollegeIds } },
      select: { id: true }
    });
    if (colleges.length !== payload.selectedCollegeIds.length) {
      return fail("One or more selected colleges were not found.", 404);
    }

    const comparison = await prisma.savedComparison.create({
      data: { userId: user.id, selectedCollegeIds: payload.selectedCollegeIds }
    });

    return ok({ comparison }, "Comparison saved.", 201);
  } catch (error) {
    if (error instanceof ZodError) return validationError(error);
    return fail("Unable to save comparison.", 500);
  }
}
