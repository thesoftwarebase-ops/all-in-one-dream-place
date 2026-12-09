"use client";

import { site } from "@/data/site";
import { lineKey } from "@/lib/cart";
import { useCart } from "./CartProvider";

// Toggles one cart line. `item` comes from serviceItem()/subtopicItem().
export default function AddToCartButton({ item, compact = false, className = "" }) {
  const { has, toggle } = useCart();
  const added = has(lineKey(item));

  if (compact) {
    return (
      <button
        type="button"
        aria-pressed={added}
        aria-label={added ? site.cart.added : site.cart.add}
        title={added ? site.cart.added : site.cart.add}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          toggle(item);
        }}
        className={`inline-flex h-8 w-8 items-center justify-center rounded-full text-lg font-bold leading-none shadow-[0_4px_12px_-2px_rgba(0,0,0,0.35)] transition-transform hover:scale-110 ${
          added ? "bg-teal-deep text-gold-soft" : "bg-gold text-ink"
        } ${className}`}
      >
        <span aria-hidden="true">{added ? "✓" : "+"}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      aria-pressed={added}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(item);
      }}
      className={`inline-flex items-center justify-center gap-2 rounded-full border px-4 py-2 text-sm font-bold transition-all hover:-translate-y-0.5 ${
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
