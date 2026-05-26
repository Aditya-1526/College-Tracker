import type { AuthUser } from "@/lib/auth/token";

type DemoUser = AuthUser & {
  password: string;
};

const demoUsers = new Map<string, DemoUser>([
  [
    "student@campuscompass.dev",
    {
      id: "demo-user-1",
      name: "Demo Student",
      email: "student@campuscompass.dev",
      password: "Password@123"
    }
  ]
]);

const savedCollegeIds = new Map<string, Set<string>>();
const savedComparisons = new Map<
  string,
  {
    id: string;
    selectedCollegeIds: string[];
    createdAt: Date;
  }[]
>();

export function isDemoMode() {
  return !process.env.DATABASE_URL || process.env.DATABASE_URL.includes("USER:PASSWORD@HOST");
}

export function demoLogin(email: string, password: string) {
  const user = demoUsers.get(email);
  if (!user || user.password !== password) return null;
  return { id: user.id, name: user.name, email: user.email };
}

export function demoSignup(name: string, email: string, password: string) {
  const existing = demoUsers.get(email);
  if (existing) return null;

  const user: DemoUser = {
    id: `demo-user-${demoUsers.size + 1}`,
    name,
    email,
    password
  };
  demoUsers.set(email, user);
  return { id: user.id, name: user.name, email: user.email };
}

export function demoUserExists(email: string) {
  return demoUsers.has(email);
}

export function saveDemoCollege(userId: string, collegeId: string) {
  const current = savedCollegeIds.get(userId) ?? new Set<string>();
  current.add(collegeId);
  savedCollegeIds.set(userId, current);
}

export function removeDemoCollege(userId: string, collegeId: string) {
  const current = savedCollegeIds.get(userId);
  current?.delete(collegeId);
}

export function getDemoSavedCollegeIds(userId: string) {
  return Array.from(savedCollegeIds.get(userId) ?? []);
}

export function saveDemoComparison(userId: string, selectedCollegeIds: string[]) {
  const current = savedComparisons.get(userId) ?? [];
  const comparison = {
    id: `demo-comparison-${Date.now()}`,
    selectedCollegeIds,
    createdAt: new Date()
  };
  current.unshift(comparison);
  savedComparisons.set(userId, current);
  return comparison;
}

export function getDemoComparisons(userId: string) {
  return savedComparisons.get(userId) ?? [];
}
