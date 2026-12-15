/* eslint-disable no-restricted-imports -- (site) route groups are site layer (docs/SITES.md § 2); the core boundary rule does not exempt them yet. */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { parseEditorJSToHtml, parseEditorJSToText } from "@/lib/editorjs";
import { getBlogPost } from "@/site/lib/blog";

/** Public URL /<channel>/blog/<slug> (rewrite, see ../page.tsx). */

function decodeSlug(slug: string): string {
	try {
		return decodeURIComponent(slug);
	} catch {
		return slug;
	}
}

export async function generateMetadata(props: {
	params: Promise<{ slug: string; channel: string }>;
}): Promise<Metadata> {
	const { slug, channel } = await props.params;
	const page = await getBlogPost(decodeSlug(slug));

	if (!page) {
		const t = await getTranslations("site.blog");
		return { title: t("notFound") };
	}

	const description = page.seoDescription || parseEditorJSToText(page.content)?.slice(0, 160) || page.title;

	return {
		title: `${page.seoTitle || page.title} — Blog`,
		description,
		alternates: { canonical: `/${channel}/blog/${page.slug}` },
		openGraph: {
			title: page.seoTitle || page.title,
			description,
			type: "article",
		},
	};
}

export default async function SiteBlogPostPage(props: {
	params: Promise<{ slug: string; channel: string }>;
}) {
	const { slug } = await props.params;
	const page = await getBlogPost(decodeSlug(slug));

	if (!page) {
		notFound();
	}

	const contentHtml = parseEditorJSToHtml(page.content);

	return (
		<article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
			<header className="mb-8">
				<h1 className="text-3xl font-bold text-foreground sm:text-4xl">{page.title}</h1>
			</header>

			{contentHtml && contentHtml.length > 0 ? (
				<div className="prose prose-lg max-w-none prose-neutral dark:prose-invert prose-headings:text-foreground prose-a:text-primary prose-a:no-underline prose-a:hover:underline">
					{contentHtml.map((html, index) => (
						<div key={index} dangerouslySetInnerHTML={{ __html: html }} />
					))}
				</div>
			) : (
				page.content && (
					<div className="prose prose-lg max-w-none prose-neutral dark:prose-invert">
						<p>{page.content}</p>
					</div>
				)
			)}
		</article>
	);
}
