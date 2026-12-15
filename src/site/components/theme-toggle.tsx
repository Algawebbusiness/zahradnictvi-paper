"use client";

import { useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { Monitor, Moon, Sun } from "lucide-react";
import { Button } from "@/ui/components/ui/button";

const themeOrder = ["light", "dark", "system"] as const;
type ThemeOption = (typeof themeOrder)[number];

const themeIcons: Record<ThemeOption, typeof Sun> = {
	light: Sun,
	dark: Moon,
	system: Monitor,
};

const noopSubscribe = () => () => {};

/** False on the server and during hydration, true once the client has taken over. */
function useHasMounted() {
	return useSyncExternalStore(
		noopSubscribe,
		() => true,
		() => false,
	);
}

/**
 * HeaderActions slot: cycles light → dark → system. The current theme is only
 * known on the client (next-themes reads localStorage), so the server and the
 * hydration render show a same-sized placeholder to avoid a mismatch.
 */
export function ThemeToggle() {
	const t = useTranslations("site.theme");
	const { theme, setTheme } = useTheme();
	const mounted = useHasMounted();

	if (!mounted) {
		return (
			<Button variant="ghost" size="sm" className="h-9 w-9 p-0" disabled>
				<span className="sr-only">{t("toggle")}</span>
			</Button>
		);
	}

	const current: ThemeOption = themeOrder.includes(theme as ThemeOption) ? (theme as ThemeOption) : "system";
	const next = themeOrder[(themeOrder.indexOf(current) + 1) % themeOrder.length];
	const Icon = themeIcons[current];
	const label = t(current);

	return (
		<Button
			variant="ghost"
			size="sm"
			className="h-9 w-9 p-0"
			onClick={() => setTheme(next)}
			aria-label={label}
			title={label}
		>
			<Icon className="h-4 w-4" />
		</Button>
	);
}
