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
const POSTS_PER_PAGE = 20;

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

/** Newest blog posts. Cached (tag `blog-pages`, the same tag the shop used before). */
export async function getBlogPosts(): Promise<BlogPostSummary[]> {
	"use cache";
	cacheLife("minutes");
	cacheTag("blog-pages");

	const result = await executePublicGraphQL(SitePageListDocument, {
		variables: { first: POSTS_PER_PAGE },
		revalidate: 300,
	});

	if (!result.ok) {
		console.error("[Blog] Failed to fetch pages:", result.error.message);
		return [];
	}

	return (result.data.pages?.edges ?? [])
		.map(({ node }) => node)
		.filter((page) => page.pageType.slug === BLOG_PAGE_TYPE_SLUG)
		.map((page) => ({
			id: page.id,
			slug: page.slug,
			title: page.title,
			created: page.created,
			excerpt: blogExcerpt(page.content),
		}));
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
