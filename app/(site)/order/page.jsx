import OrderForm from "@/components/cart/OrderForm";
import { getPublicSite } from "@/lib/public-site";

export async function generateMetadata() {
  const site = await getPublicSite();
  return {
    title: site.cart.orderTitle,
    robots: { index: false, follow: false }
  };
}

// Cart review + WhatsApp confirm. Nothing is stored server-side.
export default async function OrderPage() {
  const site = await getPublicSite();
  return (
    <div className="bg-paper pb-16 pt-28 sm:pb-24 sm:pt-40">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="text-center">
          <h1 className="font-tagline text-5xl font-bold text-plum sm:text-6xl">{site.cart.orderTitle}</h1>
          <p className="mx-auto mt-3 max-w-2xl text-base leading-relaxed text-ink/80 sm:text-lg">
            {site.cart.orderIntro}
          </p>
        </div>
        <div className="mt-10">
          <OrderForm />
        </div>
      </div>
    </div>
  );
}
