import { site } from "@/data/site";
import { mediaImage } from "@/lib/media";
import { getMediaBase } from "@/lib/media-base";
import Reveal from "../ui/Reveal";

// Home owner block (Dashboard -> Home -> Owner Section).
// Image left, description right — its own section, distinct from About.
export default async function OwnerSection({ content }) {
  const c = content || site.homeOwner;
  const base = await getMediaBase();
  return (
    <section aria-labelledby="owner-heading" className="bg-white py-16 sm:py-24">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 sm:px-6 md:grid-cols-5 md:gap-14">
        <Reveal className="md:col-span-2">
          <figure className="relative mx-auto max-w-sm md:mx-0">
            <div aria-hidden="true" className="absolute -inset-3 rounded-[2rem] border border-gold/50" />
            <div className="relative overflow-hidden rounded-[2rem] border-2 border-gold bg-teal-deep shadow-[0_30px_70px_-28px_rgba(11,59,60,0.55)]">
              <img
                src={mediaImage(c.image || site.homeOwner.image, base)}
                alt={`${site.name} — ${site.about.ownerRole}`}
                width={600}
                height={800}
                className="aspect-[3/4] w-full object-cover object-top"
              />
            </div>
          </figure>
        </Reveal>
        <Reveal delay={120} className="md:col-span-3">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-teal-bright">{site.name}</p>
          <h2 id="owner-heading" className="mt-3 font-tagline text-4xl font-bold leading-tight text-plum sm:text-5xl">
            {c.heading}
          </h2>
          <div aria-hidden="true" className="mt-5 h-px bg-gradient-to-r from-gold/70 via-gold/30 to-transparent" />
          <p className="mt-5 text-base leading-relaxed text-ink/80 sm:text-lg">{c.text}</p>
        </Reveal>
      </div>
    </section>
  );
}
