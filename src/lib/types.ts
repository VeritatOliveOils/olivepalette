export type Intensity = "delicate" | "medium" | "robust";

/** A competition award, with a link so it can be checked. */
export interface Award {
  competition: string;
  year?: number | null;
  category?: string | null;
  award?: string | null; // "Gold", "Silver", "3 stars", "Best in Class"…
  url?: string | null; // link to the result on the competition's own site
  verified?: boolean; // set by the curator after checking the link
}

/** Press coverage for a producer. */
export interface PressItem {
  outlet: string;
  title?: string | null;
  date?: string | null;
  url?: string | null;
  verified?: boolean;
}
/** One bottle size of an oil, with its own price and (optional) buy link. */
export interface ProductSize {
  size_ml: number;
  price: number | null; // in the product's currency
  buy_url?: string | null; // falls back to the product's buy_url
}

export type ProductStatus = "pending" | "approved" | "rejected";

export interface Producer {
  id: string;
  name: string;
  region: string | null; // growing region, e.g. "Priorat"
  country: string | null; // country where the olives grow, e.g. "Spain"
  ships_from: string | null; // business base / despatch country, if different
  story: string | null;
  website: string | null;
  instagram_url: string | null;
  logo_url: string | null;
  is_women_led: boolean;
  shipping_regions: string[];
  certifications_text: string | null;
  wholesale_available: boolean;
  trade_contact_email: string | null;
  trade_notes: string | null;
  press: PressItem[];
  created_at: string;
}

export interface Product {
  id: string;
  producer_id: string;
  status: ProductStatus;
  name: string;
  description: string | null;
  category: string | null;
  varietals: string[];
  region: string | null;
  country: string | null;
  farm_name: string | null;
  harvest_year: number | null;
  harvest_date: string | null;
  intensity: Intensity | null;
  flavor_tags: string[];
  tasting_notes: string | null;
  pairings: string[];
  fruitiness: number | null;
  bitterness: number | null;
  pungency: number | null;
  polyphenols_ppm: number | null;
  size_ml: number | null;
  packaging: string | null;
  price_usd: number | null; // the number; currency below says what it's in
  currency: string;
  buy_url: string | null;
  /** All bottle sizes. Optional: absent until the product_sizes migration runs. */
  sizes?: ProductSize[];
  image_url: string | null;
  organic: boolean;
  awards: string | null; // legacy free-text, kept for older listings
  awards_json: Award[];
  acidity: string | null;
  created_at: string;
  producers?: Producer;
}

export interface ClickEvent {
  id: string;
  product_id: string;
  producer_id: string;
  clicked_at: string;
  referrer: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  products?: { name: string };
  producers?: { name: string };
}

/** Shape returned by the Smart Paste parser — everything optional. */
export interface ParsedProduct {
  name?: string;
  description?: string;
  category?: string;
  varietals?: string[];
  region?: string;
  country?: string;
  farm_name?: string;
  harvest_year?: number;
  harvest_date?: string;
  intensity?: Intensity;
  flavor_tags?: string[];
  tasting_notes?: string;
  pairings?: string[];
  fruitiness?: number;
  bitterness?: number;
  pungency?: number;
  polyphenols_ppm?: number;
  size_ml?: number;
  packaging?: string;
  price_usd?: number;
  currency?: string;
  buy_url?: string;
  sizes?: { size_ml: number; price?: number; buy_url?: string }[];
  image_url?: string;
  organic?: boolean;
  awards?: string;
  awards_json?: Award[];
  acidity?: string;
}
