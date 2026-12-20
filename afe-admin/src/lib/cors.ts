import { NextResponse } from "next/server";
import { getAllowedOrigins } from "@/lib/env";

export function buildCorsHeaders(origin: string | null): HeadersInit {
  const allowed = getAllowedOrigins();
  const headers: Record<string, string> = {
    "Access-Control-Allow-Methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
    "Access-Control-Allow-Headers":
      "Content-Type, Authorization, Cache-Control, Expires, Pragma",
    "Access-Control-Allow-Credentials": "true",
    Vary: "Origin",
  };

  if (origin && allowed.includes(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }

  return headers;
}

export function isOriginAllowed(origin: string | null): boolean {
  // Native mobile apps & server-to-server requests send no Origin header.
  if (!origin) return true;
  return getAllowedOrigins().includes(origin);
}

export function corsPreflight(request: Request): NextResponse {
  const origin = request.headers.get("origin");
  if (!isOriginAllowed(origin)) {
    return new NextResponse(null, { status: 403 });
  }
  return new NextResponse(null, {
    status: 204,
    headers: buildCorsHeaders(origin),
  });
}
