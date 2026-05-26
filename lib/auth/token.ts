import { createHmac, timingSafeEqual } from "crypto";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
};

const encoder = new TextEncoder();

function base64Url(input: string | Buffer) {
  return Buffer.from(input)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function fromBase64Url(input: string) {
  const base64 = input.replace(/-/g, "+").replace(/_/g, "/");
  return Buffer.from(base64, "base64").toString("utf8");
}

function getSecret() {
  const secret = process.env.AUTH_SECRET;
  const databaseMissing = !process.env.DATABASE_URL || process.env.DATABASE_URL.includes("USER:PASSWORD@HOST");
  if (!secret && (process.env.NODE_ENV !== "production" || databaseMissing)) {
    return "campuscompass-local-development-secret";
  }
  if (!secret || secret.length < 24) {
    throw new Error("AUTH_SECRET must be set to at least 24 characters.");
  }
  return secret;
}

export function signAuthToken(user: AuthUser) {
  const header = base64Url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = base64Url(
    JSON.stringify({
      sub: user.id,
      name: user.name,
      email: user.email,
      exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7
    })
  );
  const signature = createHmac("sha256", getSecret()).update(`${header}.${payload}`).digest();
  return `${header}.${payload}.${base64Url(signature)}`;
}

export function verifyAuthToken(token: string): AuthUser | null {
  const [header, payload, signature] = token.split(".");
  if (!header || !payload || !signature) return null;

  const expected = base64Url(createHmac("sha256", getSecret()).update(`${header}.${payload}`).digest());
  const receivedBytes = encoder.encode(signature);
  const expectedBytes = encoder.encode(expected);
  if (receivedBytes.length !== expectedBytes.length || !timingSafeEqual(receivedBytes, expectedBytes)) return null;

  const parsed = JSON.parse(fromBase64Url(payload)) as {
    sub?: string;
    name?: string;
    email?: string;
    exp?: number;
  };

  if (!parsed.sub || !parsed.name || !parsed.email || !parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
    return null;
  }

  return { id: parsed.sub, name: parsed.name, email: parsed.email };
}
