-- ============================================================================
-- Chef_Book Storage Buckets & Access Policies
-- Migration: 0003_storage_buckets.sql
-- ============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'recipe-images',
    'recipe-images',
    true,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  ),
  (
    'review-images',
    'review-images',
    true,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  )
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read access for recipe and review images"
  ON storage.objects FOR SELECT
  USING (bucket_id IN ('recipe-images', 'review-images'));

CREATE POLICY "Users can upload recipe and review images to own folder"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id IN ('recipe-images', 'review-images')
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Users can update their own recipe and review images"
  ON storage.objects FOR UPDATE TO authenticated
  USING (
    bucket_id IN ('recipe-images', 'review-images')
    AND (storage.foldername(name))[1] = auth.uid()::text
  )
  WITH CHECK (
    bucket_id IN ('recipe-images', 'review-images')
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Users can delete their own recipe and review images"
  ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id IN ('recipe-images', 'review-images')
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

