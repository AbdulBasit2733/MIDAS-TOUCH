import { SignJWT, jwtVerify } from "jose";

const encoder = new TextEncoder();

export interface JwtPayloadData {
  id: string;
  role: "ADMIN" | "USER";
}

function getSecret(role: "ADMIN" | "USER"): Uint8Array {
  const secret =
    role === "ADMIN" ? process.env.ADMIN_JWT_SECRET : process.env.USER_JWT_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error(`${role}_JWT_SECRET is missing or too short`);
  }
  return encoder.encode(secret);
}

export async function signJwt(
  payload: JwtPayloadData,
  expiresIn = "7d"
): Promise<string> {
  return new SignJWT({ id: payload.id, role: payload.role })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(getSecret(payload.role));
}

export async function verifyJwt(
  token: string,
  expectedRole: "ADMIN" | "USER"
): Promise<JwtPayloadData | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret(expectedRole), {
      algorithms: ["HS256"],
    });
    const id = typeof payload.id === "string" ? payload.id : null;
    if (!id) return null;
    // Allow legacy tokens issued by kkServer that only encoded { id }.
    return { id, role: expectedRole };
  } catch {
    return null;
  }
}
