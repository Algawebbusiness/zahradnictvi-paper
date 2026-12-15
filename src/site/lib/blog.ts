import { cacheLife, cacheTag } from "next/cache";
import { SiteBlogPostDocument, SitePageListDocument } from "@/gql/graphql";
import { executePublicGraphQL } from "@/lib/graphql";
import { parseEditorJSToText } from "@/lib/editorjs";

/**
 * The shop's blog = Saleor Pages of the page type "blog" (Saleor Dashboard →
 * Page types). Served at /<channel>/blog through a rewrite in
 * src/site/next.config.mjs while PAYLOAD_API_URL is unset.
 */
export const BLOG_PAGE_TYPE_SLUG = "blog";
export const POSTS_PER_PAGE = 20;
/**
 * Saleor pages of every type are fetched and filtered to the blog type here
 * (the public API filters page types by ID only), so the listing walks the
 * newest pages in batches until it has POSTS_PER_PAGE posts.
 */
const PAGE_BATCH_SIZE = 100;
const MAX_PAGE_BATCHES = 5;

export interface BlogPostSummary {
	id: string;
	slug: string;
	title: string;
	created: string;
	excerpt: string | null;
}

export function blogExcerpt(content: string | null | undefined, maxLength = 160): string | null {
	const text = parseEditorJSToText(content);
	if (!text) return null;
	if (text.length <= maxLength) return text;
	return `${text.slice(0, maxLength).trimEnd()}...`;
}

function fetchPageBatch(after: string | null) {
	return executePublicGraphQL(SitePageListDocument, {
		variables: { first: PAGE_BATCH_SIZE, after },
		revalidate: 300,
	});
}

/** Newest blog posts. Cached (tag `blog-pages`, the same tag the shop used before). */
export async function getBlogPosts(): Promise<BlogPostSummary[]> {
	"use cache";
	cacheLife("minutes");
	cacheTag("blog-pages");

	const posts: BlogPostSummary[] = [];
	let after: string | null = null;

	for (let batch = 0; batch < MAX_PAGE_BATCHES && posts.length < POSTS_PER_PAGE; batch++) {
		const result = await fetchPageBatch(after);

		if (!result.ok) {
			console.error("[Blog] Failed to fetch pages:", result.error.message);
			break;
		}

		for (const { node: page } of result.data.pages?.edges ?? []) {
			if (page.pageType.slug !== BLOG_PAGE_TYPE_SLUG) continue;
			posts.push({
				id: page.id,
				slug: page.slug,
				title: page.title,
				created: page.created,
				excerpt: blogExcerpt(page.content),
			});
		}

		const pageInfo = result.data.pages?.pageInfo;
		if (!pageInfo?.hasNextPage || !pageInfo.endCursor) break;
		after = pageInfo.endCursor;
	}

	return posts.slice(0, POSTS_PER_PAGE);
}

/** One blog post, or null when it does not exist or is not of the blog page type. */
export async function getBlogPost(slug: string) {
	"use cache";
	cacheLife("minutes");
	cacheTag(`blog:${slug}`);

	const result = await executePublicGraphQL(SiteBlogPostDocument, {
		variables: { slug },
		revalidate: 300,
	});

	if (!result.ok) {
		console.error(`[Blog] Failed to fetch page "${slug}":`, result.error.message);
		return null;
	}

	const page = result.data.page;
	return page && page.pageType.slug === BLOG_PAGE_TYPE_SLUG ? page : null;
}
