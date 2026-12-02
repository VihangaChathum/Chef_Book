-- ============================================================================
-- Chef_Book Row Level Security (RLS) Policies
-- Migration: 0002_rls_policies.sql
-- ============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recipe_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- Profiles
CREATE POLICY "Profiles are viewable by everyone"
  ON public.profiles FOR SELECT USING (true);

CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE TO authenticated
  USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- Recipes
CREATE POLICY "Published recipes and own drafts are viewable"
  ON public.recipes FOR SELECT
  USING (is_published = true OR auth.uid() = author_id);

CREATE POLICY "Authenticated users can create their own recipes"
  ON public.recipes FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Authors can update their own recipes"
  ON public.recipes FOR UPDATE TO authenticated
  USING (auth.uid() = author_id) WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Authors can delete their own recipes"
  ON public.recipes FOR DELETE TO authenticated
  USING (auth.uid() = author_id);

-- Tags & Recipe-Tags
CREATE POLICY "Tags are viewable by everyone"
  ON public.tags FOR SELECT USING (true);

CREATE POLICY "Authenticated users can create tags"
  ON public.tags FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Recipe tags are viewable for accessible recipes"
  ON public.recipe_tags FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.recipes r
      WHERE r.id = recipe_id AND (r.is_published = true OR r.author_id = auth.uid())
    )
  );

CREATE POLICY "Recipe authors can attach tags to their recipes"
  ON public.recipe_tags FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.recipes r
      WHERE r.id = recipe_id AND r.author_id = auth.uid()
    )
  );

CREATE POLICY "Recipe authors can remove tags from their recipes"
  ON public.recipe_tags FOR DELETE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.recipes r
      WHERE r.id = recipe_id AND r.author_id = auth.uid()
    )
  );

-- Comments
CREATE POLICY "Comments on accessible recipes are viewable"
  ON public.comments FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.recipes r
      WHERE r.id = recipe_id AND (r.is_published = true OR r.author_id = auth.uid())
    )
  );

CREATE POLICY "Authenticated users can comment on published recipes"
  ON public.comments FOR INSERT TO authenticated
  WITH CHECK (
    auth.uid() = author_id
    AND EXISTS (
      SELECT 1 FROM public.recipes r
      WHERE r.id = recipe_id AND r.is_published = true
    )
  );

CREATE POLICY "Authors can update their own comments"
  ON public.comments FOR UPDATE TO authenticated
  USING (auth.uid() = author_id) WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Authors can delete their own comments"
  ON public.comments FOR DELETE TO authenticated
  USING (auth.uid() = author_id);

-- Likes
CREATE POLICY "Likes on accessible recipes are viewable"
  ON public.likes FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.recipes r
      WHERE r.id = recipe_id AND (r.is_published = true OR r.author_id = auth.uid())
    )
  );

CREATE POLICY "Authenticated users can like published recipes"
  ON public.likes FOR INSERT TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.recipes r
      WHERE r.id = recipe_id AND r.is_published = true
    )
  );

CREATE POLICY "Users can remove their own likes"
  ON public.likes FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- Reviews
CREATE POLICY "Reviews on accessible recipes are viewable"
  ON public.reviews FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.recipes r
      WHERE r.id = recipe_id AND (r.is_published = true OR r.author_id = auth.uid())
    )
  );

CREATE POLICY "Authenticated users can review published recipes"
  ON public.reviews FOR INSERT TO authenticated
  WITH CHECK (
    auth.uid() = author_id
    AND EXISTS (
      SELECT 1 FROM public.recipes r
      WHERE r.id = recipe_id AND r.is_published = true
    )
  );

CREATE POLICY "Authors can update their own reviews"
  ON public.reviews FOR UPDATE TO authenticated
  USING (auth.uid() = author_id) WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Authors can delete their own reviews"
  ON public.reviews FOR DELETE TO authenticated
  USING (auth.uid() = author_id);

-- Messages
CREATE POLICY "Users can view messages they sent or received"
  ON public.messages FOR SELECT TO authenticated
  USING (auth.uid() = sender_id OR auth.uid() = recipient_id);

CREATE POLICY "Authenticated users can send messages as themselves"
  ON public.messages FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = sender_id);

CREATE POLICY "Recipients can mark received messages as read"
  ON public.messages FOR UPDATE TO authenticated
  USING (auth.uid() = recipient_id) WITH CHECK (auth.uid() = recipient_id);

CREATE POLICY "Senders can delete their sent messages"
  ON public.messages FOR DELETE TO authenticated
  USING (auth.uid() = sender_id);

