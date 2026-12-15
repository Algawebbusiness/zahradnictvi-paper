"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { ArrowLeft } from "lucide-react";
import { LinkWithChannel } from "@/ui/atoms/link-with-channel";
import { useBouquetStore } from "@/site/lib/bouquet-store";
import { BouquetCanvas } from "./bouquet-canvas";
import { BouquetPreview } from "./bouquet-preview";
import { FlowerPicker } from "./flower-picker";

export function BouquetBuilder() {
	const t = useTranslations("site.bouquet");

	// Rehydrate the persisted store after mount (skipHydration keeps SSR and the first render equal).
	useEffect(() => {
		void useBouquetStore.persist.rehydrate();
	}, []);

	return (
		<div className="mx-auto max-w-7xl px-4 py-6">
			<div className="mb-6 flex items-center gap-3">
				<LinkWithChannel
					href="/"
					className="flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
				>
					<ArrowLeft className="h-4 w-4" />
					{t("back")}
				</LinkWithChannel>
				<h1 className="text-2xl font-bold">{t("title")}</h1>
			</div>

			<div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
				<div>
					<h2 className="mb-3 text-lg font-semibold">{t("selectFlowers")}</h2>
					<FlowerPicker />
				</div>

				<div>
					<h2 className="mb-3 text-lg font-semibold">{t("yourBouquet")}</h2>
					<BouquetCanvas />
				</div>

				<div>
					<h2 className="mb-3 text-lg font-semibold">{t("preview")}</h2>
					<BouquetPreview />
				</div>
			</div>
		</div>
	);
}
