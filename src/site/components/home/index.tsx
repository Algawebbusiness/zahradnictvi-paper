import { getTranslations } from "next-intl/server";
import { FeaturedProducts } from "@/ui/components/home/featured-products";
import { AboutSection } from "./about-section";
import { FAQSection } from "./faq-section";
import { HeroBanner } from "./hero-banner";
import { OccasionsSection } from "./occasions-section";
import { QuickCategoryAccess } from "./quick-category-access";
import { TestimonialsSection } from "./testimonials-section";
import { TrustBadges } from "./trust-badges";

/**
 * HomePage slot (src/site/slots.tsx). Core keeps the Organization / WebSite
 * JSON-LD and metadata; this renders inside the core page's <Suspense>, so the
 * sections may read the request locale (getTranslations). Featured products
 * reuse the core cached grid (collection `featured-products`, tag
 * `collection:featured-products`).
 */
export async function HomePage({ channel }: { channel: string }) {
	const t = await getTranslations("site.home");

	return (
		<div className="min-h-screen pb-16">
			<div className="px-4 pt-6">
				<HeroBanner />
			</div>

			<QuickCategoryAccess />

			<section className="mx-auto max-w-7xl px-4 py-8">
				<h2 className="sr-only">{t("productList")}</h2>
				<FeaturedProducts channel={channel} first={12} />
			</section>

			<TrustBadges />
			<OccasionsSection />
			<FAQSection />
			<TestimonialsSection />
			<AboutSection />
		</div>
	);
}
