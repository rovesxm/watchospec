-- ============================================================================
-- WatchoSpec Phase 4 Migration: Affiliate Products, Clicks & Banner Wallpaper/Tags
-- Run after 0003_phase3_compare_specoscore.sql in Supabase SQL Editor.
-- ============================================================================

-- 1. Extend site_settings for Festival Banner subtext, overlay opacity, and default retailer tags
ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS festival_banner_subtext text DEFAULT '',
  ADD COLUMN IF NOT EXISTS festival_banner_overlay_opacity integer NOT NULL DEFAULT 65
    CHECK (festival_banner_overlay_opacity >= 0 AND festival_banner_overlay_opacity <= 90),
  ADD COLUMN IF NOT EXISTS amazon_affiliate_tag text DEFAULT '',
  ADD COLUMN IF NOT EXISTS flipkart_affiliate_tag text DEFAULT '';

-- 2. Affiliate Products (unique per watch + retailer — no duplicate products)
CREATE TABLE IF NOT EXISTS public.affiliate_products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  watch_id uuid NOT NULL REFERENCES public.watches(id) ON DELETE CASCADE,
  retailer text NOT NULL CHECK (retailer IN ('amazon_in', 'flipkart', 'brand_store', 'authorized_retailer')),
  product_title text,
  direct_product_url text,
  affiliate_url text NOT NULL,
  affiliate_tag_applied text,
  price_inr integer CHECK (price_inr IS NULL OR price_inr >= 0),
  original_price_inr integer CHECK (original_price_inr IS NULL OR original_price_inr >= 0),
  price_as_of date,
  availability text NOT NULL DEFAULT 'unknown'
    CHECK (availability IN ('in_stock', 'out_of_stock', 'discontinued', 'upcoming', 'unknown')),
  is_deal boolean NOT NULL DEFAULT false,
  is_featured boolean NOT NULL DEFAULT false,
  click_count integer NOT NULL DEFAULT 0 CHECK (click_count >= 0),
  is_sample boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (watch_id, retailer)
);

DROP TRIGGER IF EXISTS trg_affiliate_products_updated_at ON public.affiliate_products;
CREATE TRIGGER trg_affiliate_products_updated_at
  BEFORE UPDATE ON public.affiliate_products
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX IF NOT EXISTS idx_affiliate_products_watch ON public.affiliate_products (watch_id);
CREATE INDEX IF NOT EXISTS idx_affiliate_products_deal ON public.affiliate_products (is_deal, is_featured);

ALTER TABLE public.affiliate_products ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "affiliate_products_public_read" ON public.affiliate_products;
CREATE POLICY "affiliate_products_public_read"
  ON public.affiliate_products
  FOR SELECT
  USING (
    public.is_owner() OR EXISTS (
      SELECT 1 FROM public.watches w
      WHERE w.id = watch_id AND w.status = 'published'
    )
  );

DROP POLICY IF EXISTS "affiliate_products_owner_manage" ON public.affiliate_products;
CREATE POLICY "affiliate_products_owner_manage"
  ON public.affiliate_products
  FOR ALL
  USING (public.is_owner())
  WITH CHECK (public.is_owner());

-- 3. Affiliate Clicks log
CREATE TABLE IF NOT EXISTS public.affiliate_clicks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.affiliate_products(id) ON DELETE CASCADE,
  referrer text,
  clicked_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_affiliate_clicks_product ON public.affiliate_clicks (product_id, clicked_at DESC);

ALTER TABLE public.affiliate_clicks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "affiliate_clicks_owner_read" ON public.affiliate_clicks;
CREATE POLICY "affiliate_clicks_owner_read"
  ON public.affiliate_clicks
  FOR SELECT
  USING (public.is_owner());

-- Safe atomic click counter callable via RPC without granting public UPDATE on affiliate_products
CREATE OR REPLACE FUNCTION public.record_affiliate_click(
  p_product_id uuid,
  p_referrer text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.affiliate_products
  SET click_count = click_count + 1
  WHERE id = p_product_id;

  IF FOUND THEN
    INSERT INTO public.affiliate_clicks (product_id, referrer)
    VALUES (p_product_id, left(COALESCE(p_referrer, ''), 500));
  END IF;
END;
$$;
