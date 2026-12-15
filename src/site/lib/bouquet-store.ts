import { create } from "zustand";
import { persist } from "zustand/middleware";
import { BOUQUET_LIMITS } from "@/site/lib/generate-bouquet";

/** Stems of one flower: at least 1, at most what POST /api/generate-bouquet accepts. */
export function clampFlowerQuantity(quantity: number): number {
	return Math.min(BOUQUET_LIMITS.maxQuantity, Math.max(1, Math.trunc(quantity)));
}

// ============================================================================
// Types
// ============================================================================

export interface BouquetProduct {
	id: string;
	name: string;
	slug: string;
	thumbnail?: { url: string; alt?: string | null } | null;
	pricing?: {
		priceRange?: {
			start?: { gross?: { amount: number; currency: string } | null } | null;
		} | null;
	} | null;
	variants?: Array<{ id: string; name?: string | null }> | null;
}

export interface SelectedFlower {
	product: BouquetProduct;
	quantity: number;
}

/** Why the last generation produced no image (shown in the preview column). */
export type BouquetNotice = "unavailable" | "error" | null;

/** Response of POST /api/generate-bouquet. */
export interface GenerateBouquetResponse {
	image: string | null;
	/** False while the AI integration is not configured (no GEMINI_API_KEY). */
	available: boolean;
	message?: string;
}

interface BouquetState {
	bouquetFlowers: SelectedFlower[];
	generatedBouquetImage: string | null;
	isGenerating: boolean;
	notice: BouquetNotice;
	addFlowerToBouquet: (product: BouquetProduct) => void;
	removeFlowerFromBouquet: (productId: string) => void;
	updateFlowerQuantity: (productId: string, quantity: number) => void;
	generateBouquet: () => Promise<void>;
	clearBouquet: () => void;
}

// ============================================================================
// Store
// ============================================================================

/**
 * Bouquet builder state. Persisted to localStorage ("bouquet-storage", only
 * the picked flowers); `skipHydration` keeps the server render and the first
 * client render identical — the builder rehydrates after mount.
 */
export const useBouquetStore = create<BouquetState>()(
	persist(
		(set, get) => ({
			bouquetFlowers: [],
			generatedBouquetImage: null,
			isGenerating: false,
			notice: null,

			addFlowerToBouquet: (product) =>
				set((state) => {
					const existing = state.bouquetFlowers.find((f) => f.product.id === product.id);
					if (existing) {
						return {
							bouquetFlowers: state.bouquetFlowers.map((f) =>
								f.product.id === product.id ? { ...f, quantity: clampFlowerQuantity(f.quantity + 1) } : f,
							),
						};
					}
					return {
						bouquetFlowers: [...state.bouquetFlowers, { product, quantity: 1 }],
					};
				}),

			removeFlowerFromBouquet: (productId) =>
				set((state) => ({
					bouquetFlowers: state.bouquetFlowers.filter((f) => f.product.id !== productId),
				})),

			updateFlowerQuantity: (productId, quantity) =>
				set((state) => ({
					bouquetFlowers: state.bouquetFlowers.map((f) =>
						f.product.id === productId ? { ...f, quantity: clampFlowerQuantity(quantity) } : f,
					),
				})),

			generateBouquet: async () => {
				const { bouquetFlowers } = get();
				if (bouquetFlowers.length === 0) return;

				set({ isGenerating: true, notice: null });

				try {
					const response = await fetch("/api/generate-bouquet", {
						method: "POST",
						headers: { "Content-Type": "application/json" },
						body: JSON.stringify({
							flowers: bouquetFlowers.map((f) => ({
								name: f.product.name,
								quantity: f.quantity,
								image: f.product.thumbnail?.url,
							})),
						}),
					});

					if (!response.ok) {
						throw new Error(`Failed to generate bouquet: ${response.status}`);
					}

					const data = (await response.json()) as GenerateBouquetResponse;
					set({
						generatedBouquetImage: data.image,
						notice: data.image ? null : data.available === false ? "unavailable" : "error",
					});
				} catch (error) {
					console.error("Error generating bouquet:", error);
					set({ notice: "error" });
				} finally {
					set({ isGenerating: false });
				}
			},

			clearBouquet: () => set({ bouquetFlowers: [], generatedBouquetImage: null, notice: null }),
		}),
		{
			name: "bouquet-storage",
			skipHydration: true,
			partialize: (state) => ({
				bouquetFlowers: state.bouquetFlowers,
			}),
		},
	),
);
