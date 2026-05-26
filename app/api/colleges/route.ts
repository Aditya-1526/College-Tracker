import { NextRequest } from "next/server";
import { ZodError } from "zod";
import { fail, ok, validationError } from "@/lib/api-response";
import { getRequestUser } from "@/lib/auth/session";
import { getPaginatedColleges } from "@/services/college-service";
import { collegeQuerySchema } from "@/validators/college";

export async function GET(request: NextRequest) {
  try {
    const query = collegeQuerySchema.parse(Object.fromEntries(request.nextUrl.searchParams));
    if (query.minFees && query.maxFees && query.minFees > query.maxFees) {
      return fail("Minimum fees cannot be greater than maximum fees.", 422);
    }

    const user = getRequestUser(request);
    const data = await getPaginatedColleges(query, user?.id);
    return ok(data);
  } catch (error) {
    if (error instanceof ZodError) return validationError(error);
    return fail("Unable to load colleges.", 500);
  }
}
