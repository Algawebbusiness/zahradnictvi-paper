# Site layer — Zahradnictví Hnojice

> Fork šablony `Algawebbusiness/storefront` (remote `template`). Shop mění jen site layer,
> aktualizace jde přes `pnpm site:update`. Pravidla a postupy: [`docs/SITES.md`](../../docs/SITES.md).
> Převzato ze zkopírovaného shopu 2026-12-15 (adopce, záloha starého stavu: tag `site-pre-adoption-2026-12-15`).

## Shop

- **Název / id:** Zahradnictví Hnojice / `zahradnictvi`
- **Repozitář:** `Algawebbusiness/zahradnictvi-paper`
- **Saleor:** `https://saleor.algaweb.site/graphql/` (Coolify, od 31. 12. 2026), kanál **`zahradnictvi-hnojice`** (CZK)
- **Staging:** `https://zahradnictvi.algaweb.site` (Coolify, `Dockerfile` šablony)
- **Výchozí jazyk:** čeština (`i18n.defaultLocale: "cs"`), angličtina podle `Accept-Language` / přepínače

## Co je v tomto shopu jinak než v šabloně

| Úprava                                                                                                                                                           | Kde                                                                                                                                                                  |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Brand, popisy, Facebook, titulek homepage, patička, menu („Vše“)                                                                                                 | `src/site/config.ts`                                                                                                                                                 |
| Logo „ZA ✿ HRADNICTVÍ“ (Geist Bold v křivkách + lucide `Flower2`, růžová)                                                                                        | `public/site/logo.svg`, `logo-dark.svg` → `brand.logo`                                                                                                               |
| Barvy: botanická zelená, růžový focus ring, krémové pozadí, radius 10 px, tmavý režim                                                                            | `src/site/theme.css`                                                                                                                                                 |
| Utilita `scrollbar-hide`                                                                                                                                         | `src/site/site.css`                                                                                                                                                  |
| Homepage: hero carousel (Embla + autoplay), rychlé kategorie, doporučené produkty (kolekce `featured-products`), trust badges, příležitosti, FAQ, recenze, o nás | `src/site/components/home/*`, slot `HomePage`                                                                                                                        |
| Hero obrázky                                                                                                                                                     | `public/site/images/hero/*` (staré `/images/hero/*` přesměrované)                                                                                                    |
| Přepínač světlý / tmavý / systémový režim                                                                                                                        | `src/site/components/theme-toggle.tsx` → slot `HeaderActions`; `next-themes` → slot `RootProviders`                                                                  |
| Konfigurátor kytic `/<kanál>/bouquet-builder`                                                                                                                    | `src/app/[channel]/(main)/(site)/bouquet-builder/`, `src/site/components/bouquet/*`, store `src/site/lib/bouquet-store.ts` (zustand, localStorage `bouquet-storage`) |
| API konfigurátoru `/api/flowers`, `/api/generate-bouquet`                                                                                                        | `src/app/(site)/api/*`, logika `src/site/lib/bouquet-flowers.ts`, `generate-bouquet.ts`                                                                              |
| Blog na Saleor Pages `/<kanál>/blog`, `/<kanál>/blog/<slug>`                                                                                                     | `src/app/[channel]/(main)/(site)/clanky/*` + rewrite v `src/site/next.config.mjs`, data `src/site/lib/blog.ts`, dotazy `src/site/graphql/SitePageList.graphql`       |
| Texty shopu (cs + en)                                                                                                                                            | `src/site/messages/*.json` (`site.*`, přepsané `footer.brandTagline`, `product.sortBy`, `blog.*`)                                                                    |
| Testy shopu                                                                                                                                                      | `src/site/tests/*.test.ts` (`pnpm exec vitest run --project site`)                                                                                                   |

### Blog

Blog jsou stránky Saleoru (Pages) s **page type `blog`** (v Saleor Dashboardu ho je třeba založit; zatím neexistuje, proto je blog prázdný).
Jádro šablony má na `/<kanál>/blog` vlastní blog z Payload CMS. Dokud `PAYLOAD_API_URL` **není** nastavená při buildu,
rewrite v `src/site/next.config.mjs` posílá `/<kanál>/blog` na site stránku `(site)/clanky` (URL se nemění, `/clanky` přesměruje na `/blog`).
Po přechodu na Payload stačí nastavit `PAYLOAD_API_URL` a přenést články. Rewrite se vypne sám.
`PAYLOAD_API_URL` musí být nastavená **při buildu i za běhu zároveň**: rewrite se rozhoduje při buildu, Payload blog jádra za běhu.
Když je jen na jedné straně, `/blog` vrací 404, nebo dál ukazuje Saleor blog.

Výpis bere nejnovější stránky Saleoru po dávkách 100 (nejvýš 5 dávek) a nechá jen typ `blog`, dokud nemá 20 článků.
Sitemap jádra uvádí všechny Saleor stránky jako `/<kanál>/pages/<slug>`, tedy i články. Až články vzniknou, budou tam pod druhou URL.
Řešení potřebuje volbu v šabloně (vyloučit page type ze sitemap, viz „Otevřené“ níže).

### Konfigurátor kytic a AI náhled

Konfigurátor nabízí prvních 30 produktů kanálu (`/api/flowers`, cache po kanálech na minuty).
AI náhled (`POST /api/generate-bouquet`) zatím **není implementovaný**. Route validuje vstup
a vrací `{ image: null, available: false }`. UI pak ukáže hlášku, že AI náhled zatím není k dispozici.
Rate limit 10 požadavků / hodinu / IP se počítá jen tehdy, když by placené volání AI opravdu proběhlo
(`BOUQUET_AI_IMPLEMENTED` v `src/site/lib/generate-bouquet.ts` + `GEMINI_API_KEY`). Množství jednoho květu UI omezí na 100, stejně jako API.
Pro implementaci: `GEMINI_API_KEY` (jen server, nikdy `NEXT_PUBLIC_`), volání Gemini v `src/app/(site)/api/generate-bouquet/route.ts` (TODO v souboru)
a pak `BOUQUET_AI_IMPLEMENTED = true`.

## Závislosti navíc (proti šabloně)

- `embla-carousel-autoplay` 8.6.0 (hero carousel; `embla-carousel-react` má šablona)
- `next-themes` 0.4.6 (tmavý režim)
- `zustand` 5.0.12 (stav konfigurátoru)

## Proměnné prostředí

Build args (Next je zapéká do bundlu): `NEXT_PUBLIC_SALEOR_API_URL`, `NEXT_PUBLIC_DEFAULT_CHANNEL=zahradnictvi-hnojice`,
`NEXT_PUBLIC_STOREFRONT_URL`, **`NEXT_PUBLIC_MEDIA_CDN_ORIGIN=https://media.algaweb.site`**
(obrázky Saleoru leží na `https://media.algaweb.site`; šablona povoluje obrázky jen z vyjmenovaných hostů, bez ní je Next optimalizátor odmítne s 400),
volitelně `NEXT_PUBLIC_WEBMCP_ENABLED`, `NEXT_PUBLIC_ZASILKOVNA_API_KEY` a `PAYLOAD_API_URL` (až při přechodu blogu na Payload; pak i za běhu).

Obrázky jsou od 31. 12. 2026 v Cloudflare R2 na `https://media.algaweb.site` a Saleor je vrací přes HTTPS.

**Starý web zahradnictvi-hnojice.cz** (Lovable, repozitář `saleor-frontend-forge`) od 31. 12. 2026 neukazuje produkty,
protože starý Saleor je zastavený. Postup přepojení je na začátku `CLAUDE.md` v jeho složce.

Runtime — navíc oproti šabloně:

| Proměnná         | Účel                                         |
| ---------------- | -------------------------------------------- |
| `GEMINI_API_KEY` | AI náhled kytice (zatím nepoužito, viz výše) |

Runtime — ze šablony, pro tento shop důležité: `SALEOR_WEBHOOK_SECRET`, `REVALIDATE_SECRET`, `DRAFT_MODE_SECRET`,
`UCP_ENABLED`, `UCP_SIGNING_KEY_ES256` (`node scripts/generate-signing-keys.mjs`), `OAUTH_JWT_SECRET`,
trvalé úložiště `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` (nebo `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN`),
`TRUSTED_IP_HEADER` (za Traefikem v Coolify `x-real-ip`; ověř na stagingu, že hlavička opravdu dorazí, jinak všichni návštěvníci
sdílí jeden rate-limit bucket `unknown`, i pro přihlášení a reset hesla), volitelně `SALEOR_APP_TOKEN` (přepínač měny v patičce),
`MERCHANT_TERMS_URL` / `MERCHANT_PRIVACY_URL`. `ACP_ENABLED` nech vypnuté (`features.acp: false` ho stejně vypíná).

## Obsah v Saleoru (otevřené)

- Stránky pro patičku: `contact`, `faq`, `shipping`, `returns`, `about`, `privacy-policy`, `terms-of-service` (odkazy vedou na `/<kanál>/pages/<slug>`).
- Kategorie z homepage: `konvalinky`, `pokojovky`, `darky`, `special` (a `smutecni` z hero); kolekce `featured-products`.
  Hero odkazy filtrují katalog přes `?categories=<slug>`, jakmile kategorie existují.
- Příležitosti (svatba, narozeniny, výročí, smuteční) vedou na `/products?occasion=…`, katalog ten parametr nezná a ukáže vše.
  Potřebuje rozhodnutí: kategorie, kolekce, nebo atribut v Saleoru.
- Page type `blog` a články.

## Výjimky z driftu

Žádné. Oprava urql (`preferGetMethod: false`) je od storefront#5 v šabloně a ESLint pravidlo `siteBoundary` vyjímá
route skupiny `(site)`, takže stránky v nich importují `@/site/*` bez `eslint-disable`.

## CI workflowy

Workflowy forku jsou v `.github/workflows/`: `site-drift.yml` (kontrola, že se nesahá do jádra) a
`site-template-update.yml` (měsíční převzetí šablony přes PR). Repozitář má proměnné `NEXT_PUBLIC_SALEOR_API_URL`,
`SALEOR_API_URL` a `NEXT_PUBLIC_DEFAULT_CHANNEL=zahradnictvi-hnojice`. Pokud šablona změní své workflowy, potřebuje
`site-template-update.yml` secret `SITE_UPDATE_TOKEN` (Contents, Pull requests, Workflows: write). `site-drift` nastav jako required check.
