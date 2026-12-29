import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

export const CRIANCA_COOKIE = "crianca_session";
const MAX_AGE = 60 * 60 * 12; // 12h

export type CriancaSession = {
  filho_id: string;
  familia_id: string;
  nome: string;
  exp: number;
};

function secret(): string {
  return process.env.CRIANCA_SESSION_SECRET || "dev-secret-trocar";
}

function b64url(input: Buffer | string): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

export function signSession(data: Omit<CriancaSession, "exp">): string {
  const payload: CriancaSession = {
    ...data,
    exp: Math.floor(Date.now() / 1000) + MAX_AGE,
  };
  const body = b64url(JSON.stringify(payload));
  const sig = b64url(createHmac("sha256", secret()).update(body).digest());
  return `${body}.${sig}`;
}

export function verifySession(token: string | undefined): CriancaSession | null {
  if (!token || !token.includes(".")) return null;
  const [body, sig] = token.split(".");
  const expected = b64url(createHmac("sha256", secret()).update(body).digest());
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(
      Buffer.from(body.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString()
    ) as CriancaSession;
    if (payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

// Lê a sessão da criança no servidor.
export function getCriancaSession(): CriancaSession | null {
  const token = cookies().get(CRIANCA_COOKIE)?.value;
  return verifySession(token);
}

export const criancaCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: MAX_AGE,
};
