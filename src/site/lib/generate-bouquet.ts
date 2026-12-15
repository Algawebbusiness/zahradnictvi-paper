/**
 * Input validation for POST /api/generate-bouquet (src/app/(site)/api/generate-bouquet).
 * Kept apart from the route so the rules are unit-tested without Next.js.
 */

export interface FlowerInput {
	name: string;
	quantity: number;
	image?: string;
}

/**
 * Whether the route really calls Gemini. False until the TODO(gemini) in
 * src/app/(site)/api/generate-bouquet/route.ts is built: until then the route
 * answers "not available" without charging the per-IP rate limit.
 */
export const BOUQUET_AI_IMPLEMENTED: boolean = false;

export const BOUQUET_LIMITS = {
	/** Distinct flowers in one request. */
	maxFlowers: 30,
	/** Stems of one flower. */
	maxQuantity: 100,
	maxNameLength: 120,
	maxImageUrlLength: 2048,
} as const;

export type ParseResult = { ok: true; flowers: FlowerInput[] } | { ok: false; error: string };

export function parseGenerateBouquetBody(body: unknown): ParseResult {
	const flowers = (body as { flowers?: unknown } | null)?.flowers;
	if (!Array.isArray(flowers) || flowers.length === 0) {
		return { ok: false, error: "At least one flower is required" };
	}
	if (flowers.length > BOUQUET_LIMITS.maxFlowers) {
		return { ok: false, error: `At most ${BOUQUET_LIMITS.maxFlowers} flowers are allowed` };
	}

	const parsed: FlowerInput[] = [];
	for (const raw of flowers as unknown[]) {
		const flower = raw as Partial<FlowerInput> | null;
		if (!flower || typeof flower.name !== "string" || !flower.name.trim()) {
			return { ok: false, error: "Each flower must have a name" };
		}
		if (flower.name.length > BOUQUET_LIMITS.maxNameLength) {
			return { ok: false, error: "Flower name is too long" };
		}
		if (
			typeof flower.quantity !== "number" ||
			!Number.isInteger(flower.quantity) ||
			flower.quantity < 1 ||
			flower.quantity > BOUQUET_LIMITS.maxQuantity
		) {
			return { ok: false, error: "Each flower must have a positive quantity" };
		}
		if (
			flower.image !== undefined &&
			(typeof flower.image !== "string" || flower.image.length > BOUQUET_LIMITS.maxImageUrlLength)
		) {
			return { ok: false, error: "Invalid flower image" };
		}
		parsed.push({ name: flower.name.trim(), quantity: flower.quantity, image: flower.image });
	}
	return { ok: true, flowers: parsed };
}
