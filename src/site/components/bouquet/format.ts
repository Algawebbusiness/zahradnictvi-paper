/** "1 000 CZK" — number in the UI locale, ISO currency code as in the original builder. */
export function formatFlowerPrice(amount: number, currency: string, locale: string): string {
	return `${amount.toLocaleString(locale === "en" ? "en-US" : "cs-CZ")} ${currency}`;
}
