/**
 * Bouquet builder store (src/site/lib/bouquet-store.ts): quantities stay
 * within what POST /api/generate-bouquet accepts.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

// The store persists to localStorage; give the node test environment one.
vi.hoisted(() => {
	const items = new Map<string, string>();
	globalThis.localStorage = {
		getItem: (key: string) => items.get(key) ?? null,
		setItem: (key: string, value: string) => void items.set(key, value),
		removeItem: (key: string) => void items.delete(key),
		clear: () => items.clear(),
		key: (index: number) => [...items.keys()][index] ?? null,
		get length() {
			return items.size;
		},
	};
});

import { BOUQUET_LIMITS } from "@/site/lib/generate-bouquet";
import { clampFlowerQuantity, useBouquetStore } from "@/site/lib/bouquet-store";

const rose = { id: "UHJvZHVjdDo2", name: "Růže", slug: "ruze" };
const quantityOf = (id: string) =>
	useBouquetStore.getState().bouquetFlowers.find((f) => f.product.id === id)?.quantity;

beforeEach(() => {
	useBouquetStore.getState().clearBouquet();
});

describe("bouquet store quantities", () => {
	it("clamps to 1..maxQuantity", () => {
		expect(clampFlowerQuantity(0)).toBe(1);
		expect(clampFlowerQuantity(2.7)).toBe(2);
		expect(clampFlowerQuantity(BOUQUET_LIMITS.maxQuantity + 5)).toBe(BOUQUET_LIMITS.maxQuantity);
	});

	it("does not add past the limit", () => {
		const { addFlowerToBouquet } = useBouquetStore.getState();
		for (let i = 0; i < BOUQUET_LIMITS.maxQuantity + 3; i++) addFlowerToBouquet(rose);
		expect(quantityOf(rose.id)).toBe(BOUQUET_LIMITS.maxQuantity);
	});

	it("clamps explicit updates", () => {
		const { addFlowerToBouquet, updateFlowerQuantity } = useBouquetStore.getState();
		addFlowerToBouquet(rose);
		updateFlowerQuantity(rose.id, 1000);
		expect(quantityOf(rose.id)).toBe(BOUQUET_LIMITS.maxQuantity);
		updateFlowerQuantity(rose.id, -3);
		expect(quantityOf(rose.id)).toBe(1);
	});
});
