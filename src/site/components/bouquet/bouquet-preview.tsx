"use client";

import { useTranslations } from "next-intl";
import { ImageIcon, Info, Loader2 } from "lucide-react";
import { useBouquetStore } from "@/site/lib/bouquet-store";

export function BouquetPreview() {
	const t = useTranslations("site.bouquet");
	const generatedBouquetImage = useBouquetStore((s) => s.generatedBouquetImage);
	const isGenerating = useBouquetStore((s) => s.isGenerating);
	const notice = useBouquetStore((s) => s.notice);

	if (isGenerating) {
		return (
			<div className="flex flex-col items-center justify-center rounded-lg border border-border bg-card py-16">
				<Loader2 className="h-8 w-8 animate-spin text-primary" />
				<p className="mt-3 text-sm text-muted-foreground">{t("previewGenerating")}</p>
				<p className="mt-1 text-xs text-muted-foreground">{t("previewWait")}</p>
			</div>
		);
	}

	if (!generatedBouquetImage) {
		return (
			<div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border px-4 py-16 text-center">
				<ImageIcon className="h-10 w-10 text-muted-foreground/50" />
				<p className="mt-3 text-sm text-muted-foreground">{t("previewTitle")}</p>
				<p className="mt-1 max-w-xs text-xs text-muted-foreground">{t("previewHint")}</p>
				{notice && (
					<p
						role="status"
						className="mt-4 flex max-w-xs items-start gap-2 rounded-md bg-muted px-3 py-2 text-left text-xs text-foreground"
					>
						<Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
						{notice === "unavailable" ? t("previewUnavailable") : t("previewError")}
					</p>
				)}
			</div>
		);
	}

	return (
		<div className="overflow-hidden rounded-lg border border-border bg-card">
			{/* eslint-disable-next-line @next/next/no-img-element */}
			<img
				src={generatedBouquetImage}
				alt={t("generatedAlt")}
				className="aspect-square w-full object-cover"
			/>
			<div className="p-3">
				<p className="text-center text-xs text-muted-foreground">{t("generatedCaption")}</p>
			</div>
		</div>
	);
}
