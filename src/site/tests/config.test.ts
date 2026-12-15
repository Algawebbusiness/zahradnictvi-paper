/**
 * The shop's site config and Next.js additions.
 */
import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { siteConfig } from "@/lib/site/config";
import { loadMessages } from "@/lib/site/messages";

type Rewrites = { beforeFiles: { source: string; destination: string }[] };
type Redirect = { source: string; destination: string; permanent: boolean };

function has(messages: unknown, key: string): boolean {
	return (
		key
			.split(".")
			.reduce<unknown>((node, part) => (node as Record<string, unknown> | undefined)?.[part], messages) !==
		undefined
	);
}

afterEach(() => {
	vi.unstubAllEnvs();
	vi.resetModules();
});

describe("site config", () => {
	it("brands the shop and serves the logo from public/site", () => {
		expect(siteConfig.id).toBe("zahradnictvi");
		expect(siteConfig.brand.siteName).toBe("Zahradnictví Hnojice");
		expect(siteConfig.i18n.defaultLocale).toBe("cs");
		const logo = siteConfig.brand.logo;
		expect(logo.type).toBe("image");
		if (logo.type !== "image") return;
		for (const src of [logo.src, logo.darkSrc, siteConfig.brand.logoUrl]) {
			expect(src?.startsWith("/site/"), src).toBe(true);
			expect(fs.existsSync(path.join(process.cwd(), "public", src!)), src).toBe(true);
		}
	});

	it("keeps the frozen ACP off and leaves the other protocols to the env", () => {
		expect(siteConfig.features.acp).toBe(false);
		for (const feature of ["mcp", "webmcp", "ucp", "llmsTxt", "productFeed", "blog"] as const) {
			expect(siteConfig.features[feature], feature).toBe(true);
		}
	});

	it("links only channel-scoped shop pages in the footer", () => {
		const links = [...siteConfig.footer.columns.flatMap((c) => c.links), ...siteConfig.footer.legalLinks];
		expect(links.length).toBeGreaterThan(0);
		for (const link of links) {
			expect(link.channelScoped, link.href).toBe(true);
			expect(link.href.startsWith("/"), link.href).toBe(true);
		}
	});

	it("resolves every { t } label of the config in both locales", async () => {
		const labels = JSON.stringify(siteConfig).match(/"t":"[^"]+"/g) ?? [];
		expect(labels.length).toBeGreaterThan(0);
		const [cs, en] = await Promise.all([loadMessages("cs"), loadMessages("en")]);
		for (const label of labels) {
			const key = label.slice(5, -1);
			expect(has(cs, key), `cs ${key}`).toBe(true);
			expect(has(en, key), `en ${key}`).toBe(true);
		}
	});

	it("lists the site's own pages in the sitemap", () => {
		expect(siteConfig.sitemap.entries.map((e) => e.path)).toEqual(["/bouquet-builder", "/blog"]);
	});
});

describe("src/site/next.config.mjs", () => {
	async function load() {
		const mod = (await import("@/site/next.config.mjs")) as {
			default: { rewrites?: () => Promise<Rewrites>; redirects: () => Promise<Redirect[]> };
		};
		return mod.default;
	}

	it("serves /<channel>/blog from the Saleor Pages blog while Payload is not configured", async () => {
		vi.stubEnv("PAYLOAD_API_URL", "");
		const config = await load();
		const rewrites = await config.rewrites!();
		expect(rewrites.beforeFiles).toEqual([
			{ source: "/:channel/blog", destination: "/:channel/clanky" },
			{ source: "/:channel/blog/:slug", destination: "/:channel/clanky/:slug" },
		]);
	});

	it("leaves /blog to the core Payload blog once PAYLOAD_API_URL is set", async () => {
		vi.stubEnv("PAYLOAD_API_URL", "https://cms.example.cz/api");
		const config = await load();
		expect(config.rewrites).toBeUndefined();
	});

	it("redirects the old hero image URLs and the internal blog path", async () => {
		const redirects = await (await load()).redirects();
		expect(redirects).toContainEqual({
			source: "/images/hero/:file",
			destination: "/site/images/hero/:file",
			permanent: true,
		});
		expect(redirects).toContainEqual({
			source: "/:channel/clanky",
			destination: "/:channel/blog",
			permanent: true,
		});
	});
});
