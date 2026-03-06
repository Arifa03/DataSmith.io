import * as jose from "jose";
import { format, formatDistanceToNow } from "date-fns";

export interface JwtHeader {
  alg?: string;
  typ?: string;
  [key: string]: unknown;
}

export interface JwtPayload {
  iss?: string;
  sub?: string;
  aud?: string | string[];
  exp?: number;
  iat?: number;
  nbf?: number;
  [key: string]: unknown;
}

export interface ClaimRow {
  key: string;
  label: string;
  value: string;
}

const CLAIM_LABELS: Record<string, string> = {
  iss: "Issuer",
  sub: "Subject",
  aud: "Audience",
  exp: "Expires",
  iat: "Issued At",
  nbf: "Not Before",
};

export type ExpiryStatus = "valid" | "expired" | "none";

export interface JwtResult {
  header: JwtHeader;
  payload: JwtPayload;
  algorithm: string;
  expiryStatus: ExpiryStatus;
  expiryLabel: string;
  claimRows: ClaimRow[];
  rawSignature: string;
  verified: boolean | null;
  error?: string;
}

export function decodeJwt(token: string): JwtResult | null {
  const trimmed = token.trim();
  if (!trimmed) return null;

  const parts = trimmed.split(".");
  if (parts.length !== 3) return null;

  try {
    const headerJson = atob(parts[0].replace(/-/g, "+").replace(/_/g, "/"));
    const payloadJson = atob(parts[1].replace(/-/g, "+").replace(/_/g, "/"));
    const header = JSON.parse(headerJson) as JwtHeader;
    const payload = JSON.parse(payloadJson) as JwtPayload;

    const algorithm = header.alg ?? "unknown";
    const rawSignature = parts[2];

    let expiryStatus: ExpiryStatus = "none";
    let expiryLabel = "No expiry claim";
    if (payload.exp != null) {
      const expDate = new Date(payload.exp * 1000);
      const now = new Date();
      if (now > expDate) {
        expiryStatus = "expired";
        expiryLabel = `Expired · ${formatDistanceToNow(expDate, { addSuffix: true })}`;
      } else {
        expiryStatus = "valid";
        expiryLabel = `Valid · expires in ${formatDistanceToNow(expDate)}`;
      }
    }

    const claimRows: ClaimRow[] = [];
    const knownKeys = ["iss", "sub", "aud", "exp", "iat", "nbf"];
    for (const key of knownKeys) {
      const v = payload[key];
      if (v === undefined) continue;
      let value: string;
      if (key === "exp" || key === "iat" || key === "nbf") {
        value = format(new Date((v as number) * 1000), "MMM d, yyyy 'at' h:mm a");
      } else if (key === "aud" && Array.isArray(v)) {
        value = v.join(", ");
      } else {
        value = String(v);
      }
      claimRows.push({ key, label: CLAIM_LABELS[key] ?? key, value });
    }

    return {
      header,
      payload,
      algorithm,
      expiryStatus,
      expiryLabel,
      claimRows,
      rawSignature,
      verified: null,
    };
  } catch {
    return null;
  }
}

export async function verifyJwt(
  token: string,
  secret: string
): Promise<{ verified: boolean; error?: string }> {
  try {
    const secretBytes = new TextEncoder().encode(secret);
    await jose.jwtVerify(token, secretBytes);
    return { verified: true };
  } catch (e) {
    return { verified: false, error: (e as Error).message };
  }
}

export function formatDate(seconds: number): string {
  return format(new Date(seconds * 1000), "MMM d, yyyy 'at' h:mm a");
}
