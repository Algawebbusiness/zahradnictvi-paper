/**
 * SITE LAYER — component slots of Zahradnictví Hnojice (owned by the fork).
 * Available slots and their props: `SiteSlots` in src/lib/site/types.ts.
 */

import type { SiteSlots } from "@/lib/site/types";
import { HomePage } from "./components/home";
import { Providers } from "./components/providers";
import { ThemeToggle } from "./components/theme-toggle";

export const slots: SiteSlots = {
	HomePage,
	HeaderActions: ThemeToggle,
	RootProviders: Providers,
};
