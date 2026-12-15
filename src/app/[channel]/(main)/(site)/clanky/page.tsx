/* eslint-disable no-restricted-imports -- (site) route groups are site layer (docs/SITES.md § 2); the core boundary rule does not exempt them yet. */
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { buildPageMetadata } from "@/lib/seo";
import { getBlogPosts } from "@/site/lib/blog";
import { BlogCard } from "@/site/components/blog-card";

/**
 * Blog of the shop on Saleor Pages. Visitors reach it at /<channel>/blog: a
 * beforeFiles rewrite in src/site/next.config.mjs maps that URL here while
 * PAYLOAD_API_URL is unset (the core /blog route serves the Payload blog), and
 * /<channel>/clanky redirects to /<channel>/blog, so there is one public URL.
 */
export async function generateMetadata(props: { params: Promise<{ channel: string }> }): Promise<Metadata> {
	const [{ channel }, t] = await Promise.all([props.params, getTranslations("site.blog")]);
	return buildPageMetadata({ title: t("title"), description: t("subtitle"), url: `/${channel}/blog` });
}

export default async function SiteBlogListPage() {
	const [posts, t, tBlog, locale] = await Promise.all([
		getBlogPosts(),
		getTranslations("site.blog"),
		getTranslations("blog"),
		getLocale(),
	]);

	return (
		<div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
			<header className="mb-10">
				<h1 className="text-3xl font-bold text-foreground sm:text-4xl">{t("title")}</h1>
				<p className="mt-2 text-lg text-muted-foreground">{t("subtitle")}</p>
			</header>

			{posts.length === 0 ? (
				<p className="text-muted-foreground">{t("noPosts")}</p>
			) : (
				<div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
					{posts.map((post) => (
						<BlogCard
							key={post.id}
							title={post.title}
							slug={post.slug}
							date={post.created}
							excerpt={post.excerpt}
							locale={locale}
							readMoreLabel={tBlog("readMore")}
						/>
					))}
				</div>
			)}
		</div>
	);
}
