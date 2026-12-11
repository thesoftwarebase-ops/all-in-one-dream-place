"use client";

import { useLanguage } from "@/components/language/LanguageProvider";
import { useCart } from "./CartProvider";

function CartIcon({ className = "" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true" className={className}>
      <path d="M3 4h2l2.2 10.2a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 2-1.6L20.5 7H6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="9.5" cy="19.5" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="17" cy="19.5" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}

// Floating cart bubble — mobile only, above the WhatsApp float,
// visible only while the cart has items.
export default function FloatingCart() {
  const { site } = useLanguage();
  const { count, openCart } = useCart();
  if (!count) return null;
  return (
    <button
      type="button"
      onClick={openCart}
      aria-label={`${site.cart.openCart} — ${count}`}
      className="cart-rise fixed bottom-[5.5rem] right-5 z-50 inline-flex h-14 w-14 items-center justify-center rounded-full bg-plum text-white shadow-[0_12px_30px_-8px_rgba(74,21,95,0.6)] transition-transform hover:scale-105 active:scale-95 md:hidden"
    >
      <CartIcon className="h-6 w-6" />
      <span
        key={count}
        className="cart-pop absolute -right-1 -top-1 inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-white px-1.5 text-xs font-bold leading-none text-plum-deep shadow-[0_2px_8px_rgba(51,11,69,0.35)]"
      >
        {count}
      </span>
    </button>
  );
}
