// Server-only rate limiter backed by Supabase (durable across Worker isolates).
// Import ONLY from other .server.ts files or inside server-function handlers.
import { supabaseAdmin } from "@/integrations/supabase/client.server";

export class RateLimitError extends Error {
  status = 429;
  constructor(message = "Too many requests. Please wait a moment and try again.") {
    super(message);
    this.name = "RateLimitError";
  }
}

/**
 * Enforce a rolling-window rate limit for a given endpoint + caller identifier.
 * Throws RateLimitError when the caller exceeds `maxRequests` within `windowSeconds`.
 *
 * @param identifier stable caller id (IP, session id, user id, ...)
 * @param endpoint short slug for the endpoint being protected
 * @param maxRequests max allowed requests inside the window
 * @param windowSeconds rolling window length in seconds
 */
export async function enforceRateLimit(
  identifier: string,
  endpoint: string,
  maxRequests: number,
  windowSeconds: number,
): Promise<void> {
  const id = (identifier || "unknown").slice(0, 200);
  const { data, error } = await supabaseAdmin.rpc("check_and_record_rate_limit", {
    _identifier: id,
    _endpoint: endpoint,
    _max_requests: maxRequests,
    _window_seconds: windowSeconds,
  });

  if (error) {
    // Fail-open on infrastructure error, but log server-side.
    console.error("[rate-limit] check failed:", error.message);
    return;
  }
  if (data === false) {
    throw new RateLimitError();
  }
}

/**
 * Derive a stable-ish caller identifier from request headers.
 * Prefers Cloudflare/Vercel real-IP headers, falls back to x-forwarded-for.
 */
export function identifierFromHeaders(headers: {
  get: (name: string) => string | null | undefined;
}): string {
  const raw =
    headers.get("cf-connecting-ip") ||
    headers.get("x-real-ip") ||
    headers.get("x-forwarded-for") ||
    "";
  const first = String(raw).split(",")[0]?.trim();
  return first || "anonymous";
}
