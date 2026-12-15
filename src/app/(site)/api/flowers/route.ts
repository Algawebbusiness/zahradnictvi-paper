/* eslint-disable no-restricted-imports -- (site) route groups are site layer (docs/SITES.md § 2); the core boundary rule does not exempt them yet. */
import { NextResponse } from "next/server";
import { getBouquetFlowers, isValidChannelSlug } from "@/site/lib/bouquet-flowers";

/**
 * GET /api/flowers?channel=<slug> — products offered in the bouquet builder
 * (public catalogue data, cached per channel; URL unchanged by the adoption).
 */
export async function GET(request: Request) {
	const channel = new URL(request.url).searchParams.get("channel");

	if (!channel) {
		return NextResponse.json({ error: "channel query parameter is required" }, { status: 400 });
	}
	if (!isValidChannelSlug(channel)) {
		return NextResponse.json({ error: "invalid channel" }, { status: 400 });
	}

	try {
		return NextResponse.json(await getBouquetFlowers(channel));
	} catch (error) {
		console.error("[API /flowers]", error instanceof Error ? error.message : error);
		return NextResponse.json({ error: "Failed to fetch products" }, { status: 502 });
	}
}
