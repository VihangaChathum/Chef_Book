-- ============================================================================
-- Chef_Book AI Semantic Search & Recommendations (pgvector)
-- Migration: 0006_ai_pgvector_embeddings.sql
-- ============================================================================

-- Enable pgvector extension (supported natively in Supabase PostgreSQL)
CREATE EXTENSION IF NOT EXISTS vector;

-- Store 768-dimensional embeddings (compatible with nomic-embed-text / open-source models)
ALTER TABLE public.recipes
  ADD COLUMN IF NOT EXISTS embedding vector(768);

-- HNSW index for fast cosine similarity search even on small/empty tables
CREATE INDEX IF NOT EXISTS idx_recipes_embedding_hnsw
  ON public.recipes
  USING hnsw (embedding vector_cosine_ops);

-- Semantic search RPC combining pgvector cosine similarity with recipe filters
CREATE OR REPLACE FUNCTION public.match_recipes(
  query_embedding vector(768),
  match_threshold float DEFAULT 0.25,
  match_count int DEFAULT 12,
  filter_category text DEFAULT NULL,
  filter_difficulty text DEFAULT NULL,
  filter_max_prep_time int DEFAULT NULL
)
RETURNS TABLE (
  id uuid,
  author_id uuid,
  title text,
  slug text,
  description text,
  category text,
  ingredients jsonb,
  instructions jsonb,
  prep_time_minutes integer,
  cook_time_minutes integer,
  servings integer,
  difficulty text,
  image_url text,
  image_path text,
  is_published boolean,
  created_at timestamptz,
  updated_at timestamptz,
  similarity float
)
LANGUAGE sql
STABLE
AS $$
  SELECT
    r.id,
    r.author_id,
    r.title,
    r.slug,
    r.description,
    r.category,
    r.ingredients,
    r.instructions,
    r.prep_time_minutes,
    r.cook_time_minutes,
    r.servings,
    r.difficulty,
    r.image_url,
    r.image_path,
    r.is_published,
    r.created_at,
    r.updated_at,
    1 - (r.embedding <=> query_embedding) AS similarity
  FROM public.recipes r
  WHERE r.is_published = true
    AND r.embedding IS NOT NULL
    AND (filter_category IS NULL OR r.category = filter_category)
    AND (filter_difficulty IS NULL OR r.difficulty = filter_difficulty)
    AND (filter_max_prep_time IS NULL OR r.prep_time_minutes <= filter_max_prep_time)
    AND (1 - (r.embedding <=> query_embedding)) >= match_threshold
  ORDER BY r.embedding <=> query_embedding ASC
  LIMIT LEAST(GREATEST(match_count, 1), 50);
$$;
