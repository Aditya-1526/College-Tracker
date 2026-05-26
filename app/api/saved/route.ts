import { NextRequest } from "next/server";
import { fail, ok } from "@/lib/api-response";
import { getRequestUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { fallbackColleges } from "@/services/fallback-college-service";
import { getDemoComparisons, getDemoSavedCollegeIds, isDemoMode } from "@/services/demo-auth-service";

function isDefined<T>(value: T | undefined): value is T {
  return Boolean(value);
}

export async function GET(request: NextRequest) {
  const user = getRequestUser(request);
  if (!user) return fail("Please log in to view saved items.", 401);

  try {
    if (isDemoMode()) {
      const collegeMap = new Map(fallbackColleges.map((college) => [college.id, college]));
      const colleges = getDemoSavedCollegeIds(user.id)
        .map((id) => collegeMap.get(id))
        .filter(isDefined)
        .map((college) => ({ ...college, isSaved: true }));
      const comparisons = getDemoComparisons(user.id).map((comparison) => ({
        ...comparison,
        colleges: comparison.selectedCollegeIds
          .map((id) => collegeMap.get(id))
          .filter(isDefined)
          .map((college) => ({ id: college.id, name: college.name, slug: college.slug }))
      }));

      return ok({ colleges, comparisons });
    }

    const [savedColleges, savedComparisons] = await Promise.all([
      prisma.savedCollege.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        include: {
          college: {
            select: {
              id: true,
              slug: true,
              name: true,
              location: true,
              city: true,
              state: true,
              type: true,
              fees: true,
              rating: true,
              ranking: true,
              image: true,
              avgPackage: true,
              highestPackage: true
            }
          }
        }
      }),
      prisma.savedComparison.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } })
    ]);

    const comparisonCollegeIds = Array.from(
      new Set(savedComparisons.flatMap((comparison) => comparison.selectedCollegeIds))
    );
    const colleges = await prisma.college.findMany({
      where: { id: { in: comparisonCollegeIds } },
      select: { id: true, name: true, slug: true }
    });
    const collegeMap = new Map(colleges.map((college) => [college.id, college]));

    return ok({
      colleges: savedColleges.map((item) => ({ ...item.college, isSaved: true })),
      comparisons: savedComparisons.map((comparison) => ({
        id: comparison.id,
        createdAt: comparison.createdAt,
        selectedCollegeIds: comparison.selectedCollegeIds,
        colleges: comparison.selectedCollegeIds.map((id) => collegeMap.get(id)).filter(Boolean)
      }))
    });
  } catch {
    return fail("Unable to load saved items.", 500);
  }
}
