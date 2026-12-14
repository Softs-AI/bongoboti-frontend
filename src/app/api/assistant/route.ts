import { SERVER_BASE_URL } from "@/environment/environment";
import { NextRequest, NextResponse } from "next/server";

/**
 * Bongobotika's shopping assistant — a pass-through to the backend.
 *
 * The assistant itself (prompt, product tools, OpenAI call, rate limit, chat
 * log) runs in the backend at /bongobotika/assistant, which is the only place the
 * OpenAI key lives. This route keeps the widget's address unchanged and adds
 * what only the storefront's server knows: the visitor's IP, browser and
 * login cookie, sent with the shared server key so the backend trusts them.
 * The backend's NDJSON stream is passed straight back.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const clientIp = (req: NextRequest) =>
  req.headers.get("cf-connecting-ip") ||
  req.headers.get("x-real-ip") ||
  req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
  "unknown";

export async function POST(req: NextRequest) {
  const body = await req.text();
  const serverKey = process.env.GUARD_KEY_SSR_WEB;

  let upstream: Response;
  try {
    upstream = await fetch(`${SERVER_BASE_URL}/bongobotika/assistant`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(serverKey
          ? {
              "x-bongoboti-ssr-key": serverKey,
              "x-bongoboti-client-ip": clientIp(req),
              "x-bongoboti-client-ua": req.headers.get("user-agent") ?? "",
              "x-bongoboti-client-token": req.cookies.get("GMK")?.value ?? "",
              "x-bongoboti-visitor-id": req.cookies.get("gmk_vid")?.value ?? "",
            }
          : {}),
      },
      body,
      // The visitor closing the chat stops the backend (and OpenAI) too.
      signal: req.signal,
    });
  } catch {
    return NextResponse.json(
      { message: "Sorry, the assistant is unavailable right now. Please try again." },
      { status: 502 },
    );
  }

  // Errors (rate limit, bad request) come back as JSON with a message.
  if (!upstream.ok || !upstream.body) {
    const data = await upstream.json().catch(() => null);
    return NextResponse.json(
      { message: data?.message ?? "Sorry, I couldn't answer just now. Please try again." },
      { status: upstream.status || 502 },
    );
  }

  return new Response(upstream.body, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}
