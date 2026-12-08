import { NextRequest, NextResponse } from "next/server";
import { getServerSupabase } from "@/lib/supabase";
import { getSizes } from "@/lib/sizes";
import type { Product } from "@/lib/types";

/**
 * Affiliate click tracker: /go/<product-id>?utm_source=...
 * Logs a click_event, then redirects to the product's buy_url.
 * Optional ?size=<ml> picks that size's own link, falling back to buy_url.
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = getServerSupabase();

  // select("*") so this works before and after the `sizes` column exists
  const { data } = await supabase.from("products").select("*").eq("id", id).maybeSingle();
  const product = data as Product | null;

  const sizeMl = Number(req.nextUrl.searchParams.get("size"));
  const size = product && sizeMl ? getSizes(product).find((s) => s.size_ml === sizeMl) : undefined;
  const target = size?.buy_url || product?.buy_url;

  if (!product || !target) {
    return NextResponse.redirect(new URL("/discover", req.url));
  }

  const sp = req.nextUrl.searchParams;
  // Fire-and-forget logging; never block the shopper on it
  await supabase.from("click_events").insert({
    product_id: product.id,
    producer_id: product.producer_id,
    referrer: req.headers.get("referer"),
    utm_source: sp.get("utm_source"),
    utm_medium: sp.get("utm_medium"),
    utm_campaign: sp.get("utm_campaign"),
  });

  return NextResponse.redirect(target, 302);
}
