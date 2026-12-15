import { cacheLife, cacheTag } from "next/cache";
import { SiteBouquetFlowersDocument } from "@/gql/graphql";
import { executePublicGraphQL } from "@/lib/graphql";
import type { BouquetProduct } from "./bouquet-store";

/** How many products the builder offers. */
export const BOUQUET_FLOWER_LIMIT = 30;

/** Saleor channel slugs: lowercase letters, digits and dashes. */
export function isValidChannelSlug(channel: string): boolean {
	return /^[a-z0-9][a-z0-9-]{0,99}$/.test(channel);
}

/**
 * Products for the bouquet builder, cached per channel for a few minutes.
 * Throws when Saleor fails, so an outage is not cached as an empty list.
 */
export async function getBouquetFlowers(channel: string): Promise<BouquetProduct[]> {
	"use cache";
	cacheLife("minutes");
	cacheTag("site:bouquet-flowers", `site:bouquet-flowers:${channel}`);

	const result = await executePublicGraphQL(SiteBouquetFlowersDocument, {
		variables: { first: BOUQUET_FLOWER_LIMIT, channel },
		revalidate: 300,
	});

	if (!result.ok) {
		throw new Error(`Saleor products query failed: ${result.error.message}`);
	}

	return (
		result.data.products?.edges.map(({ node }) => ({
			id: node.id,
			name: node.name,
			slug: node.slug,
			thumbnail: node.thumbnail ? { url: node.thumbnail.url, alt: node.thumbnail.alt } : null,
			pricing: node.pricing,
			variants: node.variants?.map((v) => ({ id: v.id, name: v.name })) ?? null,
		})) ?? []
	);
}
