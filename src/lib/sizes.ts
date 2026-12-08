import type { Product, ProductSize } from "@/lib/types";

/**
 * The sizes an oil is sold in, smallest first.
 * Falls back to the legacy single size_ml / price_usd / buy_url columns when the
 * `sizes` column is missing (pre-migration) or empty.
 */
export function getSizes(
  p: Pick<Product, "size_ml" | "price_usd" | "buy_url"> & { sizes?: ProductSize[] | null }
): ProductSize[] {
  const raw = Array.isArray(p.sizes) ? p.sizes : [];
  const clean = raw
    .map((s) => ({
      size_ml: Number(s?.size_ml),
      price: s?.price === null || s?.price === undefined ? null : Number(s.price),
      buy_url: s?.buy_url || null,
    }))
    .filter((s) => Number.isFinite(s.size_ml) && s.size_ml > 0)
    .map((s) => ({ ...s, price: s.price !== null && Number.isFinite(s.price) ? s.price : null }));
  if (clean.length > 0) return clean.sort((a, b) => a.size_ml - b.size_ml);
  if (p.size_ml != null) {
    return [
      {
        size_ml: Number(p.size_ml),
        price: p.price_usd != null ? Number(p.price_usd) : null,
        buy_url: p.buy_url || null,
      },
    ];
  }
  return [];
}

/** "250 / 500 / 750 ml" — or null when no size is known. */
export function sizeRange(sizes: ProductSize[]): string | null {
  if (sizes.length === 0) return null;
  return `${sizes.map((s) => s.size_ml).join(" / ")} ml`;
}

/** Lowest listed price across sizes, falling back to price_usd. */
export function lowestPrice(sizes: ProductSize[], fallback: number | null): number | null {
  const prices = sizes.map((s) => s.price).filter((n): n is number => n != null);
  if (prices.length > 0) return Math.min(...prices);
  return fallback != null ? Number(fallback) : null;
}
