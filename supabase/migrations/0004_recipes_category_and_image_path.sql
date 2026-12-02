-- ============================================================================
-- Chef_Book Recipes Category & Storage Path Columns
-- Migration: 0004_recipes_category_and_image_path.sql
-- ============================================================================

ALTER TABLE public.recipes
  ADD COLUMN IF NOT EXISTS category text NOT NULL DEFAULT 'general',
  ADD COLUMN IF NOT EXISTS image_path text;

ALTER TABLE public.recipes
  DROP CONSTRAINT IF EXISTS recipes_category_not_empty;

ALTER TABLE public.recipes
  ADD CONSTRAINT recipes_category_not_empty CHECK (char_length(trim(category)) > 0);

CREATE INDEX IF NOT EXISTS idx_recipes_category ON public.recipes(category);
CREATE INDEX IF NOT EXISTS idx_recipes_difficulty ON public.recipes(difficulty);
CREATE INDEX IF NOT EXISTS idx_recipes_prep_time ON public.recipes(prep_time_minutes);

