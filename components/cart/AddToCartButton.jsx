"use client";

import { toast } from "sonner";
import { site } from "@/data/site";
import { lineKey } from "@/lib/cart";
import { useCart } from "./CartProvider";

// Toggles one cart line. `item` comes from serviceItem()/subtopicItem().
// Adding gives instant feedback: badge pop + toast with a cart shortcut.
export default function AddToCartButton({ item, compact = false, className = "" }) {
  const { has, toggle, openCart } = useCart();
  const added = has(lineKey(item));

  function handle(e) {
    e.preventDefault();
    e.stopPropagation();
    toggle(item);
    if (!added) {
      toast.success(site.cart.addedToast, {
        action: { label: site.cart.viewCart, onClick: openCart }
      });
    }
  }

  if (compact) {
    return (
      <button
        type="button"
        aria-pressed={added}
        aria-label={added ? site.cart.added : site.cart.add}
        onClick={handle}
        className={`group/add relative inline-flex h-8 w-full items-center justify-center gap-1 whitespace-nowrap rounded-full border text-[10px] font-semibold transition-colors duration-200 active:scale-[0.98] ${
          added
            ? "border-teal-deep bg-teal-deep text-ivory"
            : "border-teal-deep/25 bg-white text-ink hover:border-gold hover:bg-gold/5"
        } ${className}`}
      >
        <span key={added ? "on" : "off"} className="cart-pop inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center">
          {added ? (
            <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" className="h-3 w-3">
              <path d="m2.5 6.2 2.3 2.3 4.7-5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          ) : (
            <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" className="h-3 w-3">
              <path d="M6 2v8M2 6h8" strokeLinecap="round" />
            </svg>
          )}
        </span>
        <span>{added ? site.cart.addedShort : site.cart.addShort}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      aria-pressed={added}
      aria-label={added ? site.cart.added : site.cart.add}
      onClick={handle}
      className={`inline-flex items-center justify-center gap-2 rounded-full border px-4 py-2 text-sm font-bold transition-all hover:-translate-y-0.5 active:scale-[0.98] ${
        added
          ? "border-teal-deep bg-teal-deep text-ivory"
          : "border-gold bg-gold/15 text-ink hover:border-gold hover:bg-gold/25"
      } ${className}`}
    >
      <span aria-hidden="true">{added ? "✓" : "+"}</span>
      {added ? site.cart.added : site.cart.add}
    </button>
  );
}
