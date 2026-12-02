import {
  CategoryStrip,
  CommunityBanner,
  FeaturedRecipesSection,
  HeroSection,
} from "@/components/home";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <CategoryStrip />
      <FeaturedRecipesSection />
      <CommunityBanner />
    </>
  );
}
