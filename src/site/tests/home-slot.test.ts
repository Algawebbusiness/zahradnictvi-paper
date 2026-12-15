/**
 * Homepage slot + the other slots of the shop (src/site/slots.tsx).
 */
import fs from "node:fs";
import path from "node:path";
import { isValidElement, type ReactElement, type ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next-intl/server", () => ({
	getTranslations: async (namespace: string) => (key: string) => `${namespace}.${key}`,
}));
vi.mock("@/ui/components/home/featured-products", () => ({
	FeaturedProducts: function FeaturedProducts() {
		return null;
	},
}));

const { slots } = await import("@/site/slots");
const { HomePage } = await import("@/site/components/home");
const { HeroBanner, heroBanners } = await import("@/site/components/home/hero-banner");
const { QuickCategoryAccess } = await import("@/site/components/home/quick-category-access");
const { TrustBadges } = await import("@/site/components/home/trust-badges");
const { OccasionsSection } = await import("@/site/components/home/occasions-section");
const { FAQSection } = await import("@/site/components/home/faq-section");
const { TestimonialsSection } = await import("@/site/components/home/testimonials-section");
const { AboutSection } = await import("@/site/components/home/about-section");
const { FeaturedProducts } = await import("@/ui/components/home/featured-products");
const { ThemeToggle } = await import("@/site/components/theme-toggle");
const { Providers } = await import("@/site/components/providers");

type AnyProps = { children?: ReactNode } & Record<string, unknown>;

/** Every element in a (not rendered) element tree, depth first. */
function elements(node: ReactNode): ReactElement<AnyProps>[] {
	if (Array.isArray(node)) return (node as ReactNode[]).flatMap((child) => elements(child));
	if (!isValidElement<AnyProps>(node)) return [];
	return [node, ...elements(node.props.children)];
}

const messages = (locale: string) =>
	JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/site/messages", `${locale}.json`), "utf8")) as {
		site: Record<string, Record<string, unknown>>;
	};

describe("site slots", () => {
	it("fills HomePage, HeaderActions (theme toggle) and RootProviders (next-themes)", () => {
		expect(slots.HomePage).toBe(HomePage);
		expect(slots.HeaderActions).toBe(ThemeToggle);
		expect(slots.RootProviders).toBe(Providers);
		expect(slots.Header).toBeUndefined();
		expect(slots.Footer).toBeUndefined();
	});
});

describe("HomePage slot", () => {
	it("renders the shop's sections in the original order", async () => {
		const tree = await HomePage({ channel: "zahradnictvi-hnojice" });
		const sectionTypes = elements(tree)
			.map((el) => el.type)
			.filter((type) =>
				[
					HeroBanner,
					QuickCategoryAccess,
					FeaturedProducts,
					TrustBadges,
					OccasionsSection,
					FAQSection,
					TestimonialsSection,
					AboutSection,
				].includes(type as never),
			);

		expect(sectionTypes).toEqual([
			HeroBanner,
			QuickCategoryAccess,
			FeaturedProducts,
			TrustBadges,
			OccasionsSection,
			FAQSection,
			TestimonialsSection,
			AboutSection,
		]);
	});

	it("streams featured products of the current channel from the core cached grid", async () => {
		const tree = await HomePage({ channel: "zahradnictvi-hnojice" });
		const featured = elements(tree).find((el) => el.type === FeaturedProducts);
		expect(featured?.props).toMatchObject({ channel: "zahradnictvi-hnojice", first: 12 });
	});

	it("labels the product grid through the site messages", async () => {
		const tree = await HomePage({ channel: "zahradnictvi-hnojice" });
		const heading = elements(tree).find((el) => el.type === "h2");
		expect(heading?.props.children).toBe("site.home.productList");
	});

	it("serves every hero image from public/site and has its texts in both locales", () => {
		const [cs, en] = [messages("cs"), messages("en")];
		for (const banner of heroBanners) {
			expect(banner.image.startsWith("/site/images/hero/"), banner.image).toBe(true);
			expect(fs.existsSync(path.join(process.cwd(), "public", banner.image)), banner.image).toBe(true);
			for (const key of [banner.titleKey, banner.subtitleKey, banner.ctaLabelKey].filter(
				Boolean,
			) as string[]) {
				expect(cs.site.hero, key).toHaveProperty(key);
				expect(en.site.hero, key).toHaveProperty(key);
			}
		}
	});
});
