-- Run once in Supabase → SQL Editor, BEFORE deploying the code that writes `sizes`.
-- Lets one oil list several bottle sizes, each with its own price and optional buy link.
-- Every size of the same oil stays ONE product row.
-- Item shape: { "size_ml": int, "price": number, "buy_url"?: string }
-- The old size_ml / price_usd / buy_url columns are kept (mirroring the first size)
-- so older code and queries keep working.

alter table public.products
  add column if not exists sizes jsonb not null default '[]'::jsonb;

alter table public.products
  drop constraint if exists products_sizes_is_array;
alter table public.products
  add constraint products_sizes_is_array check (jsonb_typeof(sizes) = 'array');

-- Backfill: one size entry from the existing single-size columns.
update public.products
set sizes = jsonb_build_array(
  jsonb_strip_nulls(
    jsonb_build_object(
      'size_ml', size_ml,
      'price', price_usd,
      'buy_url', nullif(buy_url, '')
    )
  )
)
where size_ml is not null
  and sizes = '[]'::jsonb;
