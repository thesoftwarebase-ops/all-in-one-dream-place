import Hero from "@/components/home/Hero";
import BrandIntro from "@/components/home/BrandIntro";
import Services from "@/components/home/Services";
import OwnerSection from "@/components/home/OwnerSection";
import Testimonials from "@/components/home/Testimonials";
import Faq from "@/components/home/Faq";
import CtaBand from "@/components/ui/CtaBand";
import { getHeroContent, getServices, getContent } from "@/lib/content";
import { getLang, getPublicSite } from "@/lib/public-site";
import { pick } from "@/lib/i18n";

// The home page is the layout default. Absolute keeps the root layout's
// English suffix from being appended to the localized title.
export async function generateMetadata() {
  const site = await getPublicSite();
  return { title: { absolute: site.meta.title } };
}

// Dashboard edits go live within a minute — no rebuild needed.
export const revalidate = 60;

// Home structure (client-approved): Hero, Our Services, Brand note,
// Owner section, Testimonials + the untouched FAQ and closing CTA.
// How It Works and Our Work stay commented out until the client says otherwise.
export default async function HomePage() {
  const [hero, services, brand, testimonials, faq, owner, lang] = await Promise.all([
    getHeroContent(),
    getServices(),
    getContent("brand"),
    getContent("testimonials"),
    getContent("faq"),
    getContent("homeOwner"),
    getLang()
  ]);
  return (
    <>
      <Hero slides={hero.slides} note={pick(lang, hero.note, hero.noteTa)} />
      <BrandIntro brand={brand} />
      <Services services={services} />
      <OwnerSection content={owner} />
      <Testimonials items={testimonials} />
      <Faq items={faq} />
      <CtaBand />
    </>
  );
}
