import { NextRequest } from "next/server";
import { ok } from "@/lib/api-response";
import { getRequestUser } from "@/lib/auth/session";

export async function GET(request: NextRequest) {
  return ok({ user: getRequestUser(request) });
}
