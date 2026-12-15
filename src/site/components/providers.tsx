"use client";

import type { ReactNode } from "react";
import { ThemeProvider } from "next-themes";

/**
 * RootProviders slot: light / dark / system colour scheme via the `.dark`
 * class on <html> (the template's dark variant). Rendered outside any
 * Suspense boundary, so it stays a client component without navigation hooks
 * (docs/SITES.md § 3).
 */
export function Providers({ children }: { children: ReactNode }) {
	return (
		<ThemeProvider attribute="class" defaultTheme="system" enableSystem>
			{children}
		</ThemeProvider>
	);
}
