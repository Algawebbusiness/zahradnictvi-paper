/* eslint-disable no-restricted-imports -- (site) route groups are site layer (docs/SITES.md § 2); the core boundary rule does not exempt them yet. */
import { NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { parseGenerateBouquetBody } from "@/site/lib/generate-bouquet";
import type { GenerateBouquetResponse } from "@/site/lib/bouquet-store";

/** Requests per IP and hour (the AI call will cost money once it exists). */
const RATE_LIMIT = { max: 10, windowSeconds: 3600 };

/**
 * POST /api/generate-bouquet — AI preview of a bouquet (URL unchanged by the adoption).
 *
 * The Gemini integration is not built yet (see src/site/README.md). Until then,
 * and whenever GEMINI_API_KEY is missing, the route answers 200 with
 * `{ image: null, available: false }` and the builder shows a friendly notice.
 *
 * TODO(gemini): build a prompt from `flowers`, call the Gemini image API with
 * process.env.GEMINI_API_KEY (server-only), return a data URL or hosted URL.
 */
export async function POST(request: Request) {
	const limit = await rateLimit(`bouquet:ip:${clientIp(request)}`, RATE_LIMIT.max, RATE_LIMIT.windowSeconds);
	if (!limit.allowed) {
		return NextResponse.json(
			{ error: "Too many requests" },
			{ status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
		);
	}

	let body: unknown;
	try {
		body = await request.json();
	} catch {
		return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
	}

	const parsed = parseGenerateBouquetBody(body);
	if (!parsed.ok) {
		return NextResponse.json({ error: parsed.error }, { status: 400 });
	}

	const response: GenerateBouquetResponse = {
		image: null,
		available: false,
		message: process.env.GEMINI_API_KEY
			? "AI bouquet generation is not implemented yet"
			: "Bouquet generation requires GEMINI_API_KEY configuration",
	};
	return NextResponse.json(response);
}
