/**
 * SITE LAYER — Next.js additions of Zahradnictví Hnojice, merged into the core
 * next.config.js by src/lib/site/next-config.mjs. Read at BUILD time.
 *
 * Blog: the shop's blog lives on Saleor Pages (src/app/[channel]/(main)/(site)/clanky).
 * Its public URL stays /<channel>/blog: while PAYLOAD_API_URL is unset, a
 * beforeFiles rewrite serves that URL from the site route instead of the core
 * Payload blog. Set PAYLOAD_API_URL (and migrate the posts) and the core blog
 * takes over without a code change.
 */

const usePayloadBlog = Boolean(process.env.PAYLOAD_API_URL);

/** @type {import("../lib/site/next-config.mjs").SiteNextConfig} */
const siteNextConfig = {
	redirects: async () => [
		// Hero images moved into the site layer (public/site/) during the template adoption.
		{ source: "/images/hero/:file", destination: "/site/images/hero/:file", permanent: true },
		// One public URL for the blog.
		{ source: "/:channel/clanky", destination: "/:channel/blog", permanent: true },
		{ source: "/:channel/clanky/:slug", destination: "/:channel/blog/:slug", permanent: true },
	],
	rewrites: usePayloadBlog
		? undefined
		: async () => ({
				beforeFiles: [
					{ source: "/:channel/blog", destination: "/:channel/clanky" },
					{ source: "/:channel/blog/:slug", destination: "/:channel/clanky/:slug" },
				],
				afterFiles: [],
				fallback: [],
			}),
};

export default siteNextConfig;
