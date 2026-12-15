/**
 * Blog on Saleor Pages (src/site/lib/blog.ts): only pages of the "blog" type,
 * collected across batches when other page types fill the newest pages.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

const executePublicGraphQL = vi.fn();

vi.mock("next/cache", () => ({ cacheLife: vi.fn(), cacheTag: vi.fn() }));
vi.mock("@/lib/graphql", () => ({
	executePublicGraphQL: (...args: unknown[]) => executePublicGraphQL(...args) as unknown,
}));

const { getBlogPost, getBlogPosts, POSTS_PER_PAGE } = await import("@/site/lib/blog");

const page = (n: number, type: string) => ({
	node: {
		id: `page-${n}`,
		slug: `page-${n}`,
		title: `Page ${n}`,
		created: "2026-12-01T10:00:00+00:00",
		content: null,
		pageType: { slug: type },
	},
});

const batch = (edges: ReturnType<typeof page>[], endCursor: string | null) => ({
	ok: true,
	data: { pages: { edges, pageInfo: { hasNextPage: endCursor !== null, endCursor } } },
});

beforeEach(() => {
	executePublicGraphQL.mockReset();
});

describe("getBlogPosts", () => {
	it("keeps only blog pages", async () => {
		executePublicGraphQL.mockResolvedValueOnce(
			batch([page(1, "blog"), page(2, "info"), page(3, "blog")], null),
		);
		const posts = await getBlogPosts();
		expect(posts.map((p) => p.slug)).toEqual(["page-1", "page-3"]);
		expect(executePublicGraphQL).toHaveBeenCalledTimes(1);
	});

	it("walks further batches when other page types crowd out blog posts", async () => {
		const infoPages = Array.from({ length: 100 }, (_, i) => page(i, "info"));
		executePublicGraphQL
			.mockResolvedValueOnce(batch(infoPages, "cursor-1"))
			.mockResolvedValueOnce(batch([page(200, "blog")], null));
		const posts = await getBlogPosts();
		expect(posts.map((p) => p.slug)).toEqual(["page-200"]);
		const [, secondCall] = executePublicGraphQL.mock.calls;
		expect((secondCall[1] as { variables: { after: string } }).variables.after).toBe("cursor-1");
	});

	it("stops at one listing page of posts", async () => {
		const blogPages = Array.from({ length: 100 }, (_, i) => page(i, "blog"));
		executePublicGraphQL.mockResolvedValueOnce(batch(blogPages, "cursor-1"));
		const posts = await getBlogPosts();
		expect(posts).toHaveLength(POSTS_PER_PAGE);
		expect(executePublicGraphQL).toHaveBeenCalledTimes(1);
	});

	it("returns an empty list when Saleor fails", async () => {
		vi.spyOn(console, "error").mockImplementation(() => {});
		executePublicGraphQL.mockResolvedValueOnce({ ok: false, error: { message: "boom" } });
		expect(await getBlogPosts()).toEqual([]);
	});
});

describe("getBlogPost", () => {
	it("returns null for pages that are not blog posts", async () => {
		executePublicGraphQL.mockResolvedValueOnce({ ok: true, data: { page: page(1, "info").node } });
		expect(await getBlogPost("page-1")).toBeNull();
	});
});
