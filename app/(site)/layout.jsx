import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FloatingWhatsApp from "@/components/layout/FloatingWhatsApp";
import CartProvider from "@/components/cart/CartProvider";
import CartSheet from "@/components/cart/CartSheet";
import FloatingCart from "@/components/cart/FloatingCart";
import LanguageProvider from "@/components/language/LanguageProvider";
import SiteLoader from "@/components/ui/SiteLoader";
import { Suspense } from "react";
import { getServices, getContent } from "@/lib/content";
import { getLang, getPublicSite } from "@/lib/public-site";

// Public metadata follows the visitor's language cookie. English remains
// the default and the only version indexed (same URL, no /ta routes).
export async function generateMetadata() {
  const site = await getPublicSite();
  return {
    title: { default: site.meta.title, template: `%s | ${site.name}` },
    description: site.meta.description,
    openGraph: {
      type: "website",
      locale: site.locale,
      siteName: site.name,
      title: site.meta.ogTitle,
      description: site.meta.ogDescription,
      url: site.homeHref,
      images: [{ url: site.logo, width: 1200, height: 1200, alt: site.logoAlt }]
    }
  };
}

// Marketing chrome: nav, footer and floating button live here,
// so private routes like /login render bare.
export default async function SiteLayout({ children }) {
  const [site, lang, services, clients] = await Promise.all([
    getPublicSite(),
    getLang(),
    getServices(),
    getContent("clients")
  ]);
  const navLinks = clients.visible === false
    ? site.nav.filter((l) => l.href !== "/clients")
    : site.nav;
  return (
    <LanguageProvider initialLang={lang} initialSite={site}>
      <script
        dangerouslySetInnerHTML={{
          __html:
            'try{var m=document.cookie.match(/(?:^|; )aidp-lang=([^;]*)/);if(m&&decodeURIComponent(m[1])==="ta")document.documentElement.lang="ta"}catch(e){}'
        }}
      />
      <div data-lang={lang}>
        <Suspense fallback={null}>
          <SiteLoader />
        </Suspense>
        <CartProvider>
          <Navbar navLinks={navLinks} services={services} />
          <main id={site.anchors.main}>{children}</main>
          <Footer services={services} />
          <FloatingWhatsApp />
          <FloatingCart />
          <CartSheet />
        </CartProvider>
      </div>
    </LanguageProvider>
  );
}
