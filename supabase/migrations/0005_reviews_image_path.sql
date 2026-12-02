-- ============================================================================
-- Chef_Book Reviews Image Path Tracking
-- Migration: 0005_reviews_image_path.sql
-- ============================================================================

ALTER TABLE public.reviews
  ADD COLUMN IF NOT EXISTS image_path text;
