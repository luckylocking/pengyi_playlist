import { SignJWT, jwtVerify } from "jose";

function secret() {
  const value = process.env.SHARE_TOKEN_SECRET;
  if (!value || value.length < 32) throw new Error("SHARE_TOKEN_SECRET must be at least 32 characters.");
  return new TextEncoder().encode(value);
}

export async function makeShareToken(playlistId: string) {
  return new SignJWT({ playlistId, scope: "listen" }).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("12h").sign(secret());
}

export async function verifyShareToken(token: string, playlistId: string) {
  try {
    const { payload } = await jwtVerify(token, secret());
    return payload.playlistId === playlistId && payload.scope === "listen";
  } catch {
    return false;
  }
}
