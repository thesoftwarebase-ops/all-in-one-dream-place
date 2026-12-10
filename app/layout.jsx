import "@fontsource/dancing-script/latin-700.css";
import "@fontsource/cormorant-garamond/latin-600.css";
import "@fontsource/cormorant-garamond/latin-700.css";
import "@fontsource/hind-madurai/latin-400.css";
import "@fontsource/hind-madurai/latin-500.css";
import "@fontsource/hind-madurai/latin-600.css";
import "./globals.css";

import SiteLoader from "@/components/ui/SiteLoader";
import SmoothScroll from "@/components/ui/SmoothScroll";
import BusyOverlay from "@/components/ui/BusyOverlay";
import MediaBaseProvider from "@/components/MediaBaseProvider";
import { Suspense } from "react";
import { Toaster } from "sonner";
import { site } from "@/data/site";
import { getMediaBase } from "@/lib/media-base";

export const metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: site.meta.title,
    template: `%s | ${site.name}`
  },
  description: site.meta.description,
  openGraph: {
    type: "website",
    locale: site.locale,
    siteName: site.name,
    title: site.meta.ogTitle,
    description: site.meta.ogDescription,
    url: site.homeHref,
    images: [{ url: site.logo, width: 1200, height: 1200, alt: site.logoAlt }]
  },
  icons: {
    icon: site.logo
  }
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: site.name,
  slogan: site.tagline,
  address: {
    "@type": "PostalAddress",
    streetAddress: site.addressParts.street,
    addressLocality: site.addressParts.locality,
    postalCode: site.addressParts.postal,
    addressRegion: site.addressParts.region,
    addressCountry: site.addressParts.country
  },
  sameAs: [site.instagram],
  url: site.url,
  image: site.logo
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: site.faq.items.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: { "@type": "Answer", text: item.a }
  }))
};

export default async function RootLayout({ children }) {
  // Escape < so admin-managed copy can never break out of the JSON-LD blocks.
  const safe = (obj) => JSON.stringify(obj).replace(/</g, "\\u003c");
  // Delivery base comes from Dashboard -> Settings; refreshed client-side.
  const mediaBase = await getMediaBase();
  return (
    <html lang={site.lang}>
      <body>
        <MediaBaseProvider initial={mediaBase}>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safe(jsonLd) }} />
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safe(faqJsonLd) }} />
          <a
            href={`#${site.anchors.main}`}
            className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-plum focus:px-5 focus:py-2 focus:text-white"
          >
            {site.a11y.skip}
          </a>
          <Suspense fallback={null}>
            <SiteLoader />
            <SmoothScroll />
            <BusyOverlay />
          </Suspense>
          <Toaster
            position="bottom-center"
            toastOptions={{
              style: {
                background: "#FFFFFF",
                color: "#2B1436",
                border: "1px solid #E6CDE9",
                borderRadius: "14px"
              },
              actionButtonStyle: {
                background: "#4A155F",
                color: "#FFFFFF",
                border: "none",
                borderRadius: "999px",
                fontWeight: 700,
                padding: "6px 12px"
              }
            }}
          />
          {children}
        </MediaBaseProvider>
      </body>
    </html>
  );
}
