import "@fontsource/dancing-script/latin-700.css";
import "@fontsource/cormorant-garamond/latin-600.css";
import "@fontsource/cormorant-garamond/latin-700.css";
import "@fontsource/hind-madurai/400.css";
import "@fontsource/hind-madurai/500.css";
import "@fontsource/hind-madurai/600.css";
import "@fontsource/hind-madurai/700.css";
import "./globals.css";

import SmoothScroll from "@/components/ui/SmoothScroll";
import BusyOverlay from "@/components/ui/BusyOverlay";
import MediaBaseProvider from "@/components/MediaBaseProvider";
import { Suspense } from "react";
import { Toaster } from "sonner";
import { site, WA_NUMBER } from "@/data/site";
import { uiTa } from "@/data/site-ta";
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
  "@type": ["LocalBusiness", "HomeGoodsStore"],
  "@id": `${site.url}/#business`,
  name: site.name,
  slogan: site.tagline,
  url: site.url,
  telephone: `+${WA_NUMBER}`,
  image: new URL(site.logo, site.url).toString(),
  logo: new URL(site.logo, site.url).toString(),
  address: {
    "@type": "PostalAddress",
    streetAddress: site.addressParts.street,
    addressLocality: site.addressParts.locality,
    postalCode: site.addressParts.postal,
    addressRegion: site.addressParts.region,
    addressCountry: site.addressParts.country
  },
  areaServed: { "@type": "City", name: site.addressParts.locality },
  sameAs: [site.instagram].filter(Boolean),
  hasMap: site.mapsUrl,
  openingHours: "Mo-Su 07:00-20:30"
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
    <html lang={site.lang} suppressHydrationWarning>
      <body>
        <MediaBaseProvider initial={mediaBase}>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safe(jsonLd) }} />
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safe(faqJsonLd) }} />
          <a
            href={`#${site.anchors.main}`}
            className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-plum focus:px-5 focus:py-2 focus:text-white"
          >
            <span className="skip-en">{site.a11y.skip}</span>
            <span className="skip-ta">{uiTa["a11y.skip"]}</span>
          </a>
          <Suspense fallback={null}>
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
