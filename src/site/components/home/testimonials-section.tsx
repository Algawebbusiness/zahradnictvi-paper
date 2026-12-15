import { Star } from "lucide-react";
import { getTranslations } from "next-intl/server";

const reviewKeys = ["review1", "review2", "review3"] as const;

function initialsOf(name: string) {
	return name
		.split(" ")
		.map((part) => part[0])
		.join("")
		.toUpperCase()
		.slice(0, 2);
}

function TestimonialCard({
	name,
	review,
	ratingLabel,
	rating = 5,
}: {
	name: string;
	review: string;
	ratingLabel: string;
	rating?: number;
}) {
	return (
		<div className="space-y-4 rounded-lg border border-border/50 bg-muted/30 p-6">
			<div className="flex items-center gap-4">
				<div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
					{initialsOf(name)}
				</div>
				<div className="flex-1">
					<p className="font-semibold text-foreground">{name}</p>
					<div className="mt-1 flex gap-0.5" role="img" aria-label={ratingLabel}>
						{Array.from({ length: rating }).map((_, i) => (
							<Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" aria-hidden="true" />
						))}
					</div>
				</div>
			</div>
			<p className="text-sm leading-relaxed text-muted-foreground">{review}</p>
		</div>
	);
}

export async function TestimonialsSection() {
	const t = await getTranslations("site.testimonials");

	return (
		<section className="px-4 py-8">
			<h2 className="mb-6 text-2xl font-bold">{t("title")}</h2>
			<div className="scrollbar-hide flex snap-x gap-4 overflow-x-auto pb-2">
				{reviewKeys.map((key) => (
					<div key={key} className="w-[280px] flex-none snap-start">
						<TestimonialCard
							name={t(`${key}.name`)}
							review={t(`${key}.review`)}
							ratingLabel={t("rating", { rating: 5 })}
						/>
					</div>
				))}
			</div>
		</section>
	);
}
