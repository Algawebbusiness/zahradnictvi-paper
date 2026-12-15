# Site layer — Zahradnictví Hnojice

> Fork šablony `Algawebbusiness/storefront` (remote `template`). Shop mění jen site layer,
> aktualizace jde přes `pnpm site:update`. Pravidla a postupy: [`docs/SITES.md`](../../docs/SITES.md).
> Převzato ze zkopírovaného shopu 2026-12-15 (adopce, záloha starého stavu: tag `site-pre-adoption-2026-12-15`).

## Shop

- **Název / id:** Zahradnictví Hnojice / `zahradnictvi`
- **Repozitář:** `Algawebbusiness/zahradnictvi-paper`
- **Saleor:** `https://saleor-core.sliplane.app/graphql/`, kanál **`zahradnictvi-hnojice`** (CZK)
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
`NEXT_PUBLIC_STOREFRONT_URL`, **`NEXT_PUBLIC_MEDIA_CDN_ORIGIN=https://saleor-algaweb.s3.amazonaws.com`**
(část produktových obrázků Saleoru leží na S3; šablona povoluje obrázky jen z vyjmenovaných hostů, bez ní je Next optimalizátor odmítne s 400),
volitelně `NEXT_PUBLIC_WEBMCP_ENABLED`, `NEXT_PUBLIC_ZASILKOVNA_API_KEY` a `PAYLOAD_API_URL` (až při přechodu blogu na Payload; pak i za běhu).

Saleor na `saleor-core.sliplane.app` vrací URL médií jako `http://…`. Šablona pro tento host povoluje jen `https`, takže tyto obrázky
se nezobrazí (nezobrazovaly se ani před adopcí). Oprava patří do Saleoru: veřejná URL přes HTTPS (`PUBLIC_URL` / `ENABLE_SSL` za proxy).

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

`src/site/core-drift-allow.txt`:

- `src/checkout/root.tsx`, `src/lib/auth/auth-provider.tsx`: `preferGetMethod: false` u obou urql klientů. Chyba šablony:
  urql 5 posílá krátké dotazy jako GET a Saleor na GET odpoví HTML Playgroundem. Checkout pak nenabídne žádnou zemi a nejde dokončit.
  Po opravě v šabloně záznamy smaž (`site:drift` na zastaralé záznamy upozorní).

Stránky v `(site)` importují `@/site/*` s `eslint-disable no-restricted-imports`, protože hraniční pravidlo ESLint v jádře
skupiny `(site)` zatím nevyjímá. Návrh pro šablonu: přidat `src/app/**/(site)/**` a `src/app/**/(site-*)/**` do `ignores` v `siteBoundary` (`eslint.config.mjs`).

## CI workflowy (čekají)

Token, kterým se repozitář plnil, nesmí zapisovat `.github/workflows/`. Workflowy forku proto čekají v `docs/site-workflows-pending/`.
Někdo s oprávněním `workflow` je zkopíruje do `.github/workflows/` (a složku `docs/site-workflows-pending/` smaže). Před zapnutím
`site-template-update.yml` nastav v repozitáři proměnné `NEXT_PUBLIC_SALEOR_API_URL` + `NEXT_PUBLIC_DEFAULT_CHANNEL=zahradnictvi-hnojice`
(jinak ověřuje proti demo Saleoru) a secret `SITE_UPDATE_TOKEN` (Contents, Pull requests, Workflows: write). `site-drift.yml` nastav jako required check.
