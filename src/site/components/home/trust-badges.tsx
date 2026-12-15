import { Clock, Flower2, Phone, Shield } from "lucide-react";
import { getTranslations } from "next-intl/server";

const badges = [
	{ icon: Clock, titleKey: "sameDayDelivery", descKey: "ordersBefore14" },
	{ icon: Flower2, titleKey: "freshnessGuarantee", descKey: "satisfactionGuaranteed" },
	{ icon: Shield, titleKey: "securePayment", descKey: "sslEncryption" },
	{ icon: Phone, titleKey: "support247", descKey: "hereForYou" },
] as const;

export async function TrustBadges() {
	const t = await getTranslations("site.trustBadges");

	return (
		<section className="bg-muted/5 px-4 py-8">
			<div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
				{badges.map((badge) => (
					<div key={badge.titleKey} className="flex flex-col items-center gap-2 p-4 text-center">
						<div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
							<badge.icon className="h-6 w-6" />
						</div>
						<div>
							<h3 className="text-sm font-semibold">{t(badge.titleKey)}</h3>
							<p className="text-xs text-muted-foreground">{t(badge.descKey)}</p>
						</div>
					</div>
				))}
			</div>
		</section>
	);
}
