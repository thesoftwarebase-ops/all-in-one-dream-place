"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { lineKey, readCart, writeCart } from "@/lib/cart";

// Cart state for the pseudo e-commerce flow. Persisted to localStorage;
// SSR-safe (items start empty, loaded in an effect after mount).
const CartContext = createContext(null);

export default function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [ready, setReady] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setItems(readCart());
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) writeCart(items);
  }, [items, ready]);

  const has = (key) => items.some((i) => lineKey(i) === key);

  function add(item) {
    const key = lineKey(item);
    setItems((list) => (list.some((i) => lineKey(i) === key) ? list : [...list, item]));
  }

  function remove(key) {
    setItems((list) => list.filter((i) => lineKey(i) !== key));
  }

  function toggle(item) {
    const key = lineKey(item);
    setItems((list) => (list.some((i) => lineKey(i) === key) ? list.filter((i) => lineKey(i) !== key) : [...list, item]));
  }

  function clear() {
    setItems([]);
  }

  const openCart = () => setIsOpen(true);
  const closeCart = () => setIsOpen(false);

  return (
    <CartContext.Provider
      value={{ items, count: items.length, has, add, remove, toggle, clear, ready, isOpen, openCart, closeCart }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
