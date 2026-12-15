"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Loader2, Plus } from "lucide-react";
import { Button } from "@/ui/components/ui/button";
import { type BouquetProduct, useBouquetStore } from "@/site/lib/bouquet-store";
import { formatFlowerPrice } from "./format";

export function FlowerPicker() {
	const t = useTranslations("site.bouquet");
	const locale = useLocale();
	const { channel } = useParams<{ channel?: string }>();
	const [products, setProducts] = useState<BouquetProduct[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [hasError, setHasError] = useState(false);
	const addFlowerToBouquet = useBouquetStore((s) => s.addFlowerToBouquet);

	useEffect(() => {
		if (!channel) return;

		const fetchProducts = async () => {
			setIsLoading(true);
			setHasError(false);

			try {
				const response = await fetch(`/api/flowers?channel=${encodeURIComponent(channel)}`);
				if (!response.ok) {
					throw new Error(`Failed to fetch: ${response.status}`);
				}
				setProducts((await response.json()) as BouquetProduct[]);
			} catch (err) {
				console.error("Error fetching flowers:", err);
				setHasError(true);
			} finally {
				setIsLoading(false);
			}
		};

		void fetchProducts();
	}, [channel]);

	if (isLoading) {
		return (
			<div className="flex items-center justify-center py-12">
				<Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
				<span className="ml-2 text-sm text-muted-foreground">{t("loading")}</span>
			</div>
		);
	}

	if (hasError) {
		return (
			<div className="rounded-lg border border-destructive/20 bg-destructive/5 p-4 text-center text-sm text-destructive">
				{t("loadError")}
			</div>
		);
	}

	if (products.length === 0) {
		return <div className="py-8 text-center text-sm text-muted-foreground">{t("noProducts")}</div>;
	}

	return (
		<div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
			{products.map((product) => {
				const price = product.pricing?.priceRange?.start?.gross;
				return (
					<div
						key={product.id}
						className="group relative overflow-hidden rounded-lg border border-border bg-card transition-shadow hover:shadow-md"
					>
						{product.thumbnail ? (
							<div className="aspect-square overflow-hidden bg-secondary">
								{/* eslint-disable-next-line @next/next/no-img-element */}
								<img
									src={product.thumbnail.url}
									alt={product.thumbnail.alt || product.name}
									className="h-full w-full object-cover transition-transform group-hover:scale-105"
								/>
							</div>
						) : (
							<div className="aspect-square bg-secondary" />
						)}
						<div className="p-2">
							<p className="truncate text-sm font-medium">{product.name}</p>
							{price && (
								<p className="text-xs text-muted-foreground">
									{formatFlowerPrice(price.amount, price.currency, locale)}
								</p>
							)}
						</div>
						<Button
							variant="default"
							size="icon"
							className="absolute right-2 bottom-2 h-8 w-8 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
							onClick={() => addFlowerToBouquet(product)}
							aria-label={t("addFlower", { name: product.name })}
						>
							<Plus className="h-4 w-4" />
						</Button>
					</div>
				);
			})}
		</div>
	);
}
