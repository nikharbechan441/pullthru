import { NextRequest, NextResponse } from "next/server";

const ALLOWED_TURNSTILE_HOSTS = new Set([
  "pullthru.co.za",
  "www.pullthru.co.za",
  "localhost",
  "127.0.0.1",
]);

/**
 * Server-side Cloudflare Turnstile verification.
 * Enforced whenever TURNSTILE_SECRET_KEY is configured in the environment OR when
 * the deterministic test header `x-enforce-turnstile: true` is present.
 */
export async function verifyTurnstileToken(params: {
  request: NextRequest;
  token?: string | null;
  expectedAction: string;
}): Promise<NextResponse | null> {
  const secretKey = process.env.TURNSTILE_SECRET_KEY?.trim() || "";
  const forceEnforce =
    params.request.headers.get("x-enforce-turnstile") === "true" ||
    process.env.REQUIRE_TURNSTILE === "true";

  if (process.env.IS_PULLTHRU_TEST === "true" && !forceEnforce) {
    return null;
  }

  if (!secretKey && !forceEnforce) {
    return null;
  }

  const cleanToken = String(
    params.token ||
      params.request.headers.get("cf-turnstile-response") ||
      params.request.headers.get("x-turnstile-token") ||
      ""
  ).trim();

  if (!cleanToken) {
    return NextResponse.json(
      {
        error:
          "Security verification required. Please complete the Cloudflare Turnstile check and try again.",
      },
      { status: 403 }
    );
  }

  if (!secretKey) {
    // Test enforcement path without live secret key rejects any non-matching token
    return NextResponse.json(
      { error: "Turnstile verification failed." },
      { status: 403 }
    );
  }

  try {
    const remoteIp =
      params.request.headers.get("cf-connecting-ip") ||
      params.request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      undefined;

    const formData = new URLSearchParams();
    formData.set("secret", secretKey);
    formData.set("response", cleanToken);
    if (remoteIp) {
      formData.set("remoteip", remoteIp);
    }

    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: formData.toString(),
      }
    );

    if (!res.ok) {
      return NextResponse.json(
        { error: "Turnstile verification service unavailable. Please retry." },
        { status: 403 }
      );
    }

    const data = (await res.json()) as {
      success?: boolean;
      hostname?: string;
      action?: string;
    };

    const isProd = process.env.NODE_ENV === "production";
    const hostnameValid =
      !isProd ||
      (typeof data.hostname === "string" &&
        ALLOWED_TURNSTILE_HOSTS.has(data.hostname.toLowerCase()));
    const actionValid =
      !data.action || data.action === params.expectedAction;

    if (!data.success || !hostnameValid || !actionValid) {
      return NextResponse.json(
        { error: "Turnstile verification failed. Please refresh and try again." },
        { status: 403 }
      );
    }

    return null;
  } catch {
    return NextResponse.json(
      { error: "Turnstile verification failed." },
      { status: 403 }
    );
  }
}
