-- Table privileges enable Data API access. The existing row-level security
-- policies still decide which rows each role can read or change.
GRANT USAGE ON SCHEMA public TO anon, authenticated;

GRANT SELECT ON TABLE
  public.profiles, public.recipes, public.tags, public.recipe_tags,
  public.comments, public.likes, public.reviews
TO anon, authenticated;

GRANT INSERT, UPDATE ON TABLE public.profiles TO authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE
  public.recipes, public.comments, public.reviews, public.messages
TO authenticated;
GRANT INSERT, DELETE ON TABLE public.recipe_tags, public.likes TO authenticated;
GRANT INSERT ON TABLE public.tags TO authenticated;
GRANT SELECT ON TABLE public.messages TO authenticated;
