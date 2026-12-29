import { NextResponse } from "next/server";
import { CRIANCA_COOKIE } from "@/lib/crianca-session";

export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(CRIANCA_COOKIE, "", { path: "/", maxAge: 0 });
  return res;
}
