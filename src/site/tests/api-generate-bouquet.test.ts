/**
 * POST /api/generate-bouquet (src/app/(site)/api/generate-bouquet/route.ts).
 * Without the Gemini integration the route must degrade gracefully.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const rateLimit = vi.fn();

vi.mock("@/lib/rate-limit", () => ({
	clientIp: () => "203.0.113.7",
	rateLimit: (...args: unknown[]) => rateLimit(...args) as unknown,
}));

// Lets a test pretend the Gemini call exists (BOUQUET_AI_IMPLEMENTED).
const ai = { implemented: false };
vi.mock("@/site/lib/generate-bouquet", async (importOriginal) => {
	const actual = await importOriginal<typeof import("@/site/lib/generate-bouquet")>();
	return {
		...actual,
		get BOUQUET_AI_IMPLEMENTED() {
			return ai.implemented;
		},
	};
});

const { POST } = await import("@/app/(site)/api/generate-bouquet/route");
const { BOUQUET_LIMITS, parseGenerateBouquetBody } = await import("@/site/lib/generate-bouquet");

const post = (body: unknown) =>
	POST(
		new Request("http://localhost/api/generate-bouquet", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: typeof body === "string" ? body : JSON.stringify(body),
		}),
	);

const validBody = { flowers: [{ name: "Růže", quantity: 5, image: "https://cdn.example/ruze.webp" }] };

beforeEach(() => {
	rateLimit.mockReset();
	rateLimit.mockResolvedValue({ allowed: true, retryAfterSeconds: 0 });
});

afterEach(() => {
	vi.unstubAllEnvs();
	ai.implemented = false;
});

describe("POST /api/generate-bouquet", () => {
	it("degrades gracefully without GEMINI_API_KEY: 200, no image, available=false", async () => {
		vi.stubEnv("GEMINI_API_KEY", "");
		const res = await post(validBody);
		expect(res.status).toBe(200);
		expect(await res.json()).toEqual({
			image: null,
			available: false,
			message: "Bouquet generation requires GEMINI_API_KEY configuration",
		});
	});

	it("still answers available=false while the Gemini call is not implemented", async () => {
		vi.stubEnv("GEMINI_API_KEY", "test-key");
		const res = await post(validBody);
		expect(res.status).toBe(200);
		const data = (await res.json()) as { image: unknown; available: boolean; message: string };
		expect(data.image).toBeNull();
		expect(data.available).toBe(false);
		expect(data.message).not.toContain("test-key");
	});

	it("does not charge the rate limit while nothing would be generated", async () => {
		vi.stubEnv("GEMINI_API_KEY", "test-key");
		rateLimit.mockResolvedValue({ allowed: false, retryAfterSeconds: 120 });
		for (let i = 0; i < 12; i++) {
			const res = await post(validBody);
			expect(res.status).toBe(200);
		}
		expect(rateLimit).not.toHaveBeenCalled();
	});

	it("rejects invalid JSON", async () => {
		const res = await post("{not json");
		expect(res.status).toBe(400);
		expect(await res.json()).toEqual({ error: "Invalid request body" });
	});

	it("rejects an empty bouquet and bad flowers", async () => {
		for (const body of [
			{},
			{ flowers: [] },
			{ flowers: [{ name: "", quantity: 1 }] },
			{ flowers: [{ name: "Růže", quantity: 0 }] },
			{ flowers: [{ name: "Růže", quantity: 1.5 }] },
			{ flowers: [{ name: "Růže", quantity: "2" }] },
		]) {
			const res = await post(body);
			expect(res.status, JSON.stringify(body)).toBe(400);
		}
	});

	it("rate-limits per client IP and sends Retry-After once the AI call runs", async () => {
		ai.implemented = true;
		vi.stubEnv("GEMINI_API_KEY", "test-key");
		rateLimit.mockResolvedValue({ allowed: false, retryAfterSeconds: 120 });
		const res = await post(validBody);
		expect(res.status).toBe(429);
		expect(res.headers.get("Retry-After")).toBe("120");
		expect(rateLimit).toHaveBeenCalledWith("bouquet:ip:203.0.113.7", 10, 3600);
	});
});

describe("parseGenerateBouquetBody", () => {
	it("enforces the size limits", () => {
		const flower = { name: "Tulipán", quantity: 1 };
		expect(parseGenerateBouquetBody({ flowers: Array(BOUQUET_LIMITS.maxFlowers).fill(flower) }).ok).toBe(
			true,
		);
		expect(parseGenerateBouquetBody({ flowers: Array(BOUQUET_LIMITS.maxFlowers + 1).fill(flower) }).ok).toBe(
			false,
		);
		expect(
			parseGenerateBouquetBody({ flowers: [{ ...flower, quantity: BOUQUET_LIMITS.maxQuantity + 1 }] }).ok,
		).toBe(false);
		expect(parseGenerateBouquetBody({ flowers: [{ ...flower, name: "x".repeat(121) }] }).ok).toBe(false);
		expect(parseGenerateBouquetBody({ flowers: [{ ...flower, image: 42 }] }).ok).toBe(false);
	});

	it("trims names and keeps valid input", () => {
		expect(parseGenerateBouquetBody({ flowers: [{ name: "  Růže ", quantity: 3 }] })).toEqual({
			ok: true,
			flowers: [{ name: "Růže", quantity: 3, image: undefined }],
		});
	});
});
