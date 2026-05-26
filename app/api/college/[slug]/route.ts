import { NextRequest } from "next/server";
import { ZodError } from "zod";
import { fail, ok, validationError } from "@/lib/api-response";
import { getRequestUser } from "@/lib/auth/session";
import { getCollegeBySlug } from "@/services/college-service";
import { slugParamSchema } from "@/validators/college";

export async function GET(request: NextRequest, context: { params: { slug: string } }) {
  try {
    const { slug } = slugParamSchema.parse(context.params);
    const user = getRequestUser(request);
    const college = await getCollegeBySlug(slug, user?.id);

    if (!college) return fail("College not found.", 404);
    return ok(college);
  } catch (error) {
    if (error instanceof ZodError) return validationError(error);
    return fail("Unable to load college details.", 500);
  }
}
