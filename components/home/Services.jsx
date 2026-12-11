import { services as seedServices } from "@/data/site";
import { getPublicSite } from "@/lib/public-site";
import Reveal from "../ui/Reveal";
import SectionHeading from "../ui/SectionHeading";
import ServiceCard from "../ui/ServiceCard";

// Home "Our Services": all services, always (no featured filtering).
// Mobile renders every service as a compact box (no vertical product
// scrolling); desktop keeps the full card grid.
export default async function Services({ services = seedServices }) {
  const site = await getPublicSite();
  const t = site.sections.services;
  return (
    <section id="services" aria-labelledby="services-heading" className="bg-mist py-8 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading id="services-heading" heading={t.heading} intro={t.intro} tone="dark" compact divider={false} />

        <ul className="mt-4 grid grid-cols-3 items-stretch gap-2.5 sm:hidden">
          {services.map((s) => (
            <li key={s.slug} className="h-full">
              <ServiceCard service={s} compact />
            </li>
          ))}
        </ul>

        <ul className="mt-10 hidden auto-rows-fr grid-cols-1 gap-5 sm:grid sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s, i) => (
            <li key={s.slug} className="h-full">
              <Reveal delay={Math.min(i * 60, 240)} className="h-full">
                <ServiceCard service={s} index={i} />
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
