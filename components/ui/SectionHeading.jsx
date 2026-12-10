import Reveal from "./Reveal";
import SectionDivider from "./SectionDivider";

// Shared section heading: floral partition, Dancing Script title, intro — centered.
// compact: tighter mobile type/spacing (used where mobile space is precious).
export default function SectionHeading({ id, heading, intro, tone = "dark", center = true, divider = true, compact = false }) {
  const headingCls = tone === "light" ? "text-lavender-soft" : "text-plum";
  const introCls = tone === "light" ? "text-white/85" : "text-ink/80";
  return (
    <Reveal>
      {divider ? <SectionDivider align={center ? "center" : "left"} /> : null}
      <h2
        id={id}
        className={`mt-3 sm:mt-4 font-tagline font-bold ${compact ? "text-3xl sm:text-5xl" : "text-4xl sm:text-5xl"} ${headingCls} ${
          center ? "text-center" : ""
        }`}
      >
        {heading}
      </h2>
      {intro ? (
        <p
          className={`mt-2 sm:mt-3 max-w-2xl leading-relaxed ${compact ? "text-sm sm:text-base" : "text-base"} ${introCls} ${
            center ? "mx-auto text-center" : ""
          }`}
        >
          {intro}
        </p>
      ) : null}
    </Reveal>
  );
}
