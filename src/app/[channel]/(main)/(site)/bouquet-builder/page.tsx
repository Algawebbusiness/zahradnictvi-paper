/* eslint-disable no-restricted-imports -- (site) route groups are site layer (docs/SITES.md § 2); the core boundary rule does not exempt them yet. */
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { buildPageMetadata } from "@/lib/seo";
import { BouquetBuilder } from "@/site/components/bouquet/bouquet-builder";

/** /<channel>/bouquet-builder — the shop's bouquet builder (site layer, URL unchanged). */
export async function generateMetadata(props: { params: Promise<{ channel: string }> }): Promise<Metadata> {
	const [{ channel }, t] = await Promise.all([props.params, getTranslations("site.bouquet")]);
	return buildPageMetadata({
		title: t("title"),
		description: t("description"),
		url: `/${channel}/bouquet-builder`,
	});
}

export default function BouquetBuilderPage() {
	return <BouquetBuilder />;
}
