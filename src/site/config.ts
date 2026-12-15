/**
 * SITE LAYER — settings of Zahradnictví Hnojice (owned by the fork, never by
 * the template).
 *
 * Objects merge over the template defaults (src/lib/site/defaults.ts); arrays
 * and `brand.logo` replace them. All options: `SiteConfig` in
 * src/lib/site/types.ts and docs/SITES.md.
 *
 * Data only: this module is bundled into client components and MCP Apps
 * iframes — no secrets, no imports besides `@/lib/site/*`.
 */

import { defineSiteConfig } from "@/lib/site/define";

export default defineSiteConfig({
	id: "zahradnictvi",
	brand: {
		siteName: "Zahradnictví Hnojice",
		copyrightHolder: "Zahradnictví Hnojice",
		organizationName: "Zahradnictví Hnojice",
		defaultBrand: "Zahradnictví Hnojice",
		tagline: "Čerstvé květiny a rostliny od lokálních pěstitelů. Doručení po celé ČR.",
		description:
			"Čerstvé květiny, kytice a rostliny od lokálních pěstitelů. Široký výběr pro každou příležitost. Doručení po celé ČR.",
		logoAriaLabel: "Zahradnictví Hnojice",
		titleTemplate: "%s | Zahradnictví Hnojice",
		logoUrl: "/site/logo.svg",
		social: {
			twitter: null,
			instagram: null,
			facebook: "https://www.facebook.com/zahradnictvihnojice",
		},
		// Wordmark "ZA ✿ HRADNICTVÍ" (Geist Bold outlines + lucide Flower2), drawn with
		// 4px transparent padding top and bottom so `h-7` (footer, checkout) renders
		// the 20px artwork at the same size as the header.
		logo: {
			type: "image",
			src: "/site/logo.svg",
			darkSrc: "/site/logo-dark.svg",
			width: 140,
			height: 28,
			alt: "Zahradnictví Hnojice",
		},
	},
	i18n: { defaultLocale: "cs" },
	header: {
		nav: {
			// Static text (the header nav is cached); the shop is Czech-first.
			allProductsLabel: "Vše",
		},
	},
	footer: {
		// The Saleor "footer" menu wins when it has items; these columns show while it is empty.
		columns: [
			{
				title: { t: "footer.support" },
				links: [
					{ label: { t: "footer.contactUs" }, href: "/pages/contact", channelScoped: true },
					{ label: { t: "footer.faqs" }, href: "/pages/faq", channelScoped: true },
					{ label: { t: "footer.shipping" }, href: "/pages/shipping", channelScoped: true },
					{ label: { t: "footer.returns" }, href: "/pages/returns", channelScoped: true },
				],
			},
			{
				title: { t: "footer.company" },
				links: [
					{ label: { t: "footer.about" }, href: "/pages/about", channelScoped: true },
					{ label: { t: "footer.privacyPolicy" }, href: "/pages/privacy-policy", channelScoped: true },
					{ label: { t: "footer.termsOfService" }, href: "/pages/terms-of-service", channelScoped: true },
					{ label: { t: "site.footer.blog" }, href: "/blog", channelScoped: true },
				],
			},
		],
		legalLinks: [
			{ label: { t: "footer.privacyPolicy" }, href: "/pages/privacy-policy", channelScoped: true },
			{ label: { t: "footer.termsOfService" }, href: "/pages/terms-of-service", channelScoped: true },
		],
	},
	home: {
		title: { absolute: "Zahradnictví Hnojice – květiny, kytice a rostliny" },
	},
	sitemap: {
		entries: [
			{ path: "/bouquet-builder", changeFrequency: "monthly", priority: 0.6 },
			{ path: "/blog", changeFrequency: "weekly", priority: 0.5 },
		],
	},
	features: {
		// Saleor Pages blog of this shop is served at /<channel>/blog through a rewrite
		// (src/site/next.config.mjs); the core Payload blog takes over once PAYLOAD_API_URL is set.
		blog: true,
		// ACP is frozen/experimental in the template: keep it off for this shop even if ACP_ENABLED leaks into env.
		acp: false,
	},
});
