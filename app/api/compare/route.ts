import { NextRequest } from "next/server";
import { ZodError } from "zod";
import { fail, ok, validationError } from "@/lib/api-response";
import { getCollegesForCompare } from "@/services/college-service";
import { compareQuerySchema } from "@/validators/save";

export async function GET(request: NextRequest) {
  try {
    const { ids } = compareQuerySchema.parse(Object.fromEntries(request.nextUrl.searchParams));
    const colleges = await getCollegesForCompare(ids);

    if (colleges.length !== ids.length) {
      return fail("One or more selected colleges were not found.", 404);
    }

    return ok({ colleges });
  } catch (error) {
    if (error instanceof ZodError) return validationError(error);
    return fail("Unable to compare colleges.", 500);
  }
}
