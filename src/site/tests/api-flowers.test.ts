/**
 * GET /api/flowers (src/app/(site)/api/flowers/route.ts) — bouquet builder catalogue.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

const executePublicGraphQL = vi.fn();

vi.mock("next/cache", () => ({ cacheLife: vi.fn(), cacheTag: vi.fn() }));
vi.mock("@/lib/graphql", () => ({
	executePublicGraphQL: (...args: unknown[]) => executePublicGraphQL(...args) as unknown,
}));

const { GET } = await import("@/app/(site)/api/flowers/route");
const { BOUQUET_FLOWER_LIMIT, isValidChannelSlug } = await import("@/site/lib/bouquet-flowers");

const get = (query: string) => GET(new Request(`http://localhost/api/flowers${query}`));

const productNode = {
	id: "UHJvZHVjdDox",
	name: "Pokojová rostlina",
	slug: "pokojova-rostlina",
	thumbnail: { url: "https://cdn.example/rostlina.webp", alt: "" },
	pricing: { priceRange: { start: { gross: { amount: 1000, currency: "CZK" } } } },
	variants: [{ id: "UHJvZHVjdFZhcmlhbnQ6OA==", name: "Default" }],
};

beforeEach(() => {
	executePublicGraphQL.mockReset();
});

describe("GET /api/flowers", () => {
	it("requires the channel query parameter", async () => {
		const res = await get("");
		expect(res.status).toBe(400);
		expect(executePublicGraphQL).not.toHaveBeenCalled();
	});

	it("rejects malformed channel slugs before calling Saleor", async () => {
		for (const bad of ["Zahradnictvi", "a/b", "x".repeat(101), "-start", "a b"]) {
			expect(isValidChannelSlug(bad), bad).toBe(false);
		}
		const res = await get("?channel=%3Cscript%3E");
		expect(res.status).toBe(400);
		expect(executePublicGraphQL).not.toHaveBeenCalled();
	});

	it("returns the channel's products in the builder's shape", async () => {
		executePublicGraphQL.mockResolvedValue({
			ok: true,
			data: { products: { edges: [{ node: productNode }] } },
		});

		const res = await get("?channel=zahradnictvi-hnojice");

		expect(res.status).toBe(200);
		expect(await res.json()).toEqual([
			{
				id: productNode.id,
				name: productNode.name,
				slug: productNode.slug,
				thumbnail: productNode.thumbnail,
				pricing: productNode.pricing,
				variants: [{ id: "UHJvZHVjdFZhcmlhbnQ6OA==", name: "Default" }],
			},
		]);
		const [, options] = executePublicGraphQL.mock.calls[0] as [unknown, { variables: unknown }];
		expect(options.variables).toEqual({ first: BOUQUET_FLOWER_LIMIT, channel: "zahradnictvi-hnojice" });
	});

	it("answers an empty list when the channel has no products", async () => {
		executePublicGraphQL.mockResolvedValue({ ok: true, data: { products: null } });
		const res = await get("?channel=zahradnictvi-hnojice");
		expect(res.status).toBe(200);
		expect(await res.json()).toEqual([]);
	});

	it("maps a Saleor failure to 502 instead of an empty (cached) list", async () => {
		const spy = vi.spyOn(console, "error").mockImplementation(() => {});
		executePublicGraphQL.mockResolvedValue({ ok: false, error: { message: "boom" } });

		const res = await get("?channel=zahradnictvi-hnojice");

		expect(res.status).toBe(502);
		expect(await res.json()).toEqual({ error: "Failed to fetch products" });
		spy.mockRestore();
	});
});
