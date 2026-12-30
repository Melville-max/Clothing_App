import { BrandStory } from "@/components/home/BrandStory";
import { EssentialCollection } from "@/components/home/EssentialCollection";
import { FeaturedProducts } from "@/components/home/FeaturedProducts";
import { FinalCampaign } from "@/components/home/FinalCampaign";
import { Hero } from "@/components/home/Hero";
import { ModernClassics } from "@/components/home/ModernClassics";
import { NewArrivals } from "@/components/home/NewArrivals";
import { OuterwearEdit } from "@/components/home/OuterwearEdit";

export function HomePage() {
  return (
    <>
      <Hero />
      <NewArrivals />
      <EssentialCollection />
      <ModernClassics />
      <OuterwearEdit />
      <FeaturedProducts />
      <BrandStory />
      <FinalCampaign />
    </>
  );
}
