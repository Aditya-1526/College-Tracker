import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { collegeQuerySchema } from "@/validators/college";
import type { z } from "zod";
import {
  getFallbackCollegeBySlug,
  getFallbackCollegesForCompare,
  getFallbackFilters,
  getFallbackPaginatedColleges
} from "./fallback-college-service";

type CollegeQuery = z.infer<typeof collegeQuerySchema>;

function shouldUseFallbackData() {
  return !process.env.DATABASE_URL || process.env.DATABASE_URL.includes("USER:PASSWORD@HOST");
}

export async function getCollegeFilters() {
  if (shouldUseFallbackData()) return getFallbackFilters();

  const [cities, states, types] = await Promise.all([
    prisma.college.findMany({ distinct: ["city"], orderBy: { city: "asc" }, select: { city: true } }),
    prisma.college.findMany({ distinct: ["state"], orderBy: { state: "asc" }, select: { state: true } }),
    prisma.college.findMany({ distinct: ["type"], orderBy: { type: "asc" }, select: { type: true } })
  ]);

  return {
    cities: cities.map((item) => item.city),
    states: states.map((item) => item.state),
    types: types.map((item) => item.type)
  };
}

export function buildCollegeWhere(query: CollegeQuery): Prisma.CollegeWhereInput {
  return {
    ...(query.search
      ? {
          name: {
            contains: query.search,
            mode: Prisma.QueryMode.insensitive
          }
        }
      : {}),
    ...(query.city ? { city: query.city } : {}),
    ...(query.state ? { state: query.state } : {}),
    ...(query.type ? { type: query.type } : {}),
    ...(query.rating ? { rating: { gte: query.rating } } : {}),
    ...(query.minFees || query.maxFees
      ? {
          fees: {
            ...(query.minFees ? { gte: query.minFees } : {}),
            ...(query.maxFees ? { lte: query.maxFees } : {})
          }
        }
      : {})
  };
}

export async function getPaginatedColleges(query: CollegeQuery, userId?: string) {
  if (shouldUseFallbackData()) return getFallbackPaginatedColleges(query);

  const where = buildCollegeWhere(query);
  const skip = (query.page - 1) * query.pageSize;

  const [colleges, total, filters, saved] = await Promise.all([
    prisma.college.findMany({
      where,
      orderBy: [{ ranking: "asc" }],
      skip,
      take: query.pageSize,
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
    }),
    prisma.college.count({ where }),
    getCollegeFilters(),
    userId
      ? prisma.savedCollege.findMany({ where: { userId }, select: { collegeId: true } })
      : Promise.resolve([])
  ]);

  const savedIds = new Set(saved.map((item) => item.collegeId));

  return {
    colleges: colleges.map((college) => ({ ...college, isSaved: savedIds.has(college.id) })),
    pagination: {
      page: query.page,
      pageSize: query.pageSize,
      total,
      totalPages: Math.max(1, Math.ceil(total / query.pageSize))
    },
    filters
  };
}

export async function getCollegeBySlug(slug: string, userId?: string) {
  if (shouldUseFallbackData()) return getFallbackCollegeBySlug(slug);

  const college = await prisma.college.findUnique({
    where: { slug },
    include: {
      courses: { orderBy: { name: "asc" } },
      placementStat: true,
      reviews: { orderBy: { rating: "desc" } }
    }
  });

  if (!college) return null;

  const saved = userId
    ? await prisma.savedCollege.findUnique({ where: { userId_collegeId: { userId, collegeId: college.id } } })
    : null;

  return { ...college, isSaved: Boolean(saved) };
}

export async function getCollegesForCompare(ids: string[]) {
  if (shouldUseFallbackData()) return getFallbackCollegesForCompare(ids);

  return prisma.college.findMany({
    where: { id: { in: ids } },
    orderBy: { ranking: "asc" },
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
  });
}
