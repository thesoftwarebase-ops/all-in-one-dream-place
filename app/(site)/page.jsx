import Hero from "@/components/home/Hero";
import BrandIntro from "@/components/home/BrandIntro";
import Services from "@/components/home/Services";
import OwnerSection from "@/components/home/OwnerSection";
import Testimonials from "@/components/home/Testimonials";
import Faq from "@/components/home/Faq";
import CtaBand from "@/components/ui/CtaBand";
import { getHeroSlides, getServices, getContent } from "@/lib/content";

// Dashboard edits go live within a minute — no rebuild needed.
export const revalidate = 60;

// Home structure (client-approved): Hero, Our Services, Brand note,
// Owner section, Testimonials + the untouched FAQ and closing CTA.
// How It Works and Our Work stay commented out until the client says otherwise.
export default async function HomePage() {
  const [slides, services, brand, testimonials, faq, owner] = await Promise.all([
    getHeroSlides(),
    getServices(),
    getContent("brand"),
    getContent("testimonials"),
    getContent("faq"),
    getContent("homeOwner")
  ]);
  return (
    <>
      <Hero slides={slides} />
      <BrandIntro brand={brand} />
      <Services services={services} />
      <OwnerSection content={owner} />
      <Testimonials items={testimonials} />
      <Faq items={faq} />
      <CtaBand />
    </>
  );
}
