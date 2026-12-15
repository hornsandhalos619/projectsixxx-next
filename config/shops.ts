/**
 * Outbound shop lanes. Never invent live storefront URLs.
 *
 * Commerce pivot 2026-09-06 (founder): soft-launch is Shopify.
 * Store move 2026-12-15: customer links use the Horns & Halos domain.
 * The previous myshopify host is recognized only so a stale env value or a
 * stored href is rewritten onto that domain. It is not a link target.
 * Spreadshop paused — SPREADSHOP_URL_LOCKED retained but not auto-applied.
 */
export type OutboundShop = {
  id: "shopify" | "spreadshop";
  title: string;
  dek: string;
  /** Empty string omits this lane from the public shop. */
  url: string;
  cta: string;
};

/** Customer-facing storefront. Product and collection paths carry over. */
export const SHOPIFY_STOREFRONT_ORIGIN = "https://hornsandhalos.projectsixxx.com";

/**
 * Retired storefront host. Rewritten onto SHOPIFY_STOREFRONT_ORIGIN.
 * The Admin API token still belongs to this shop; see SHOPIFY_SHOP.
 */
export const RETIRED_SHOPIFY_HOST = "hornshalosshop.myshopify.com";

/**
 * Public catalog host for products.json. Not a customer link and not the
 * Storefront API (no token). The canonical domain is still being connected
 * and does not serve the catalog yet. This is the new shop's myshopify host.
 */
export const SHOPIFY_CATALOG_ORIGIN = "https://08d5pq-je.myshopify.com";

function stripTrailingSlash(value: string): string {
  return value.replace(/\/+$/, "");
}

/** Store root. SHOPIFY_URL overrides. A retired-host value is rewritten. */
export function shopifyStorefrontOrigin(raw = process.env.SHOPIFY_URL ?? ""): string {
  const trimmed = raw.trim();
  if (!trimmed) return SHOPIFY_STOREFRONT_ORIGIN;
  try {
    const url = new URL(trimmed);
    if (url.hostname === RETIRED_SHOPIFY_HOST) return SHOPIFY_STOREFRONT_ORIGIN;
    const path = url.pathname.replace(/\/+$/, "");
    return `${url.origin}${path}`;
  } catch {
    return SHOPIFY_STOREFRONT_ORIGIN;
  }
}

/** Root storefront URL with a trailing slash, for existing hrefs. */
export const shopifyUrl = `${shopifyStorefrontOrigin()}/`;

/** Catalog origin. SHOPIFY_CATALOG_ORIGIN overrides. Retired host is not used. */
export function shopifyCatalogOrigin(raw = process.env.SHOPIFY_CATALOG_ORIGIN ?? ""): string {
  const trimmed = raw.trim();
  if (!trimmed) return SHOPIFY_CATALOG_ORIGIN;
  try {
    const url = new URL(trimmed);
    if (url.hostname === RETIRED_SHOPIFY_HOST) return SHOPIFY_CATALOG_ORIGIN;
    return stripTrailingSlash(url.origin);
  } catch {
    return SHOPIFY_CATALOG_ORIGIN;
  }
}

/** Point a stored or stale shop href at the canonical storefront, preserving path and query. */
export function canonicalShopLink(href: string): string {
  const trimmed = href.trim();
  if (!/^https?:\/\//i.test(trimmed)) return href;
  try {
    const url = new URL(trimmed);
    if (url.hostname !== RETIRED_SHOPIFY_HOST) return href;
    return new URL(url.pathname + url.search + url.hash, `${SHOPIFY_STOREFRONT_ORIGIN}/`).toString();
  } catch {
    return href;
  }
}

/** Retained locked door (no hyphens). Not auto-applied while Spreadshop is paused. */
export const SPREADSHOP_URL_LOCKED = "https://hornsandhalos.myspreadshop.com/";

/** Paused lane: env only. Empty omits the lane from the public shop. */
export const spreadshopUrl = (process.env.SPREADSHOP_URL ?? "").trim();

export const outboundShops: OutboundShop[] = [
  {
    id: "shopify",
    title: "Shopify",
    dek: "R001 door for Horns & Halos merch. Primary.",
    url: shopifyUrl,
    cta: "Enter Shopify store",
  },
  {
    id: "spreadshop",
    title: "Spreadshop",
    dek: "Paused. Secondary door when the founder reopens this lane.",
    url: spreadshopUrl,
    cta: "Open Spreadshop",
  },
];

export function visibleOutboundShops(shops: OutboundShop[] = outboundShops) {
  return shops.filter((shop) => shop.url.length > 0);
}

/** Verified 2026-11-10 via Shopify /collections.json (20 Crest Tapestries). */
export const tapestryCollectionHandle = "crest-tapestries";

export function tapestryCollectionUrl(utmContent = "home-hero"): string {
  const url = new URL(
    `${shopifyUrl.replace(/\/$/, "")}/collections/${tapestryCollectionHandle}`,
  );
  url.searchParams.set("utm_source", "projectsixxx");
  url.searchParams.set("utm_medium", "referral");
  url.searchParams.set("utm_campaign", "tapestry-drop");
  url.searchParams.set("utm_content", utmContent);
  return url.toString();
}
