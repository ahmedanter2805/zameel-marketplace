"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { CartItemClient, Product, ProductVariant } from "@/lib/types";

interface WishlistEntry {
  target_type: "product" | "equipment";
  product_id?: string | null;
  equipment_id?: string | null;
}

interface StoreContextValue {
  cart: CartItemClient[];
  wishlist: WishlistEntry[];
  cartCount: number;
  subtotalPiasters: number;
  isAuthenticated: boolean;
  addToCart: (product: Product, quantity?: number, variant?: ProductVariant | null) => Promise<void>;
  updateCartQty: (productId: string, variantId: string | null, quantity: number) => Promise<void>;
  removeFromCart: (productId: string, variantId: string | null) => Promise<void>;
  clearCartLocal: () => void;
  toggleWishlist: (targetType: "product" | "equipment", itemId: string) => Promise<void>;
  isWishlisted: (targetType: "product" | "equipment", itemId: string) => boolean;
}

const StoreContext = createContext<StoreContextValue | null>(null);
const CART_STORAGE_KEY = "zameel_cart_v1";
const WISHLIST_STORAGE_KEY = "zameel_wishlist_v1";

export function StoreProvider({
  initialAuthenticated,
  children,
}: {
  initialAuthenticated: boolean;
  children: React.ReactNode;
}) {
  const [cart, setCart] = useState<CartItemClient[]>([]);
  const [wishlist, setWishlist] = useState<WishlistEntry[]>([]);
  const isAuthenticated = initialAuthenticated;
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const savedCart = localStorage.getItem(CART_STORAGE_KEY);
        if (savedCart) setCart(JSON.parse(savedCart));
        const savedWish = localStorage.getItem(WISHLIST_STORAGE_KEY);
        if (savedWish) setWishlist(JSON.parse(savedWish));
      } catch {
        // ignore storage parse error
      }
      setHydrated(true);
    });
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist, hydrated]);

  // Sync with server cart & wishlist when authenticated
  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;
    (async () => {
      try {
        const [cartRes, wishRes] = await Promise.all([
          fetch("/api/cart", { cache: "no-store" }),
          fetch("/api/wishlist", { cache: "no-store" }),
        ]);
        if (!active) return;
        if (cartRes.ok) {
          const data = await cartRes.json();
          if (Array.isArray(data.items) && data.items.length > 0) {
            setCart(data.items);
          }
        }
        if (wishRes.ok) {
          const data = await wishRes.json();
          if (Array.isArray(data.items)) {
            setWishlist(data.items);
          }
        }
      } catch {
        // non-blocking
      }
    })();
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const addToCart = useCallback(
    async (product: Product, quantity = 1, variant: ProductVariant | null = null) => {
      const vId = variant?.id ?? null;
      setCart((prev) => {
        const idx = prev.findIndex(
          (i) => i.product_id === product.id && (i.variant_id ?? null) === vId
        );
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = { ...copy[idx], quantity: copy[idx].quantity + quantity };
          return copy;
        }
        return [...prev, { product_id: product.id, variant_id: vId, quantity, product, variant }];
      });

      if (isAuthenticated) {
        await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ product_id: product.id, variant_id: vId, quantity }),
        }).catch(() => {});
      }
    },
    [isAuthenticated]
  );

  const updateCartQty = useCallback(
    async (productId: string, variantId: string | null, quantity: number) => {
      if (quantity <= 0) {
        setCart((prev) =>
          prev.filter((i) => !(i.product_id === productId && (i.variant_id ?? null) === variantId))
        );
      } else {
        setCart((prev) =>
          prev.map((i) =>
            i.product_id === productId && (i.variant_id ?? null) === variantId
              ? { ...i, quantity }
              : i
          )
        );
      }

      if (isAuthenticated) {
        await fetch("/api/cart", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ product_id: productId, variant_id: variantId, quantity }),
        }).catch(() => {});
      }
    },
    [isAuthenticated]
  );

  const removeFromCart = useCallback(
    async (productId: string, variantId: string | null) => {
      await updateCartQty(productId, variantId, 0);
    },
    [updateCartQty]
  );

  const clearCartLocal = useCallback(() => {
    setCart([]);
  }, []);

  const isWishlisted = useCallback(
    (targetType: "product" | "equipment", itemId: string) =>
      wishlist.some((w) =>
        targetType === "product" ? w.product_id === itemId : w.equipment_id === itemId
      ),
    [wishlist]
  );

  const toggleWishlist = useCallback(
    async (targetType: "product" | "equipment", itemId: string) => {
      const exists = isWishlisted(targetType, itemId);
      setWishlist((prev) => {
        if (exists) {
          return prev.filter((w) =>
            targetType === "product" ? w.product_id !== itemId : w.equipment_id !== itemId
          );
        }
        return [
          ...prev,
          targetType === "product"
            ? { target_type: "product", product_id: itemId }
            : { target_type: "equipment", equipment_id: itemId },
        ];
      });

      if (isAuthenticated) {
        await fetch("/api/wishlist", {
          method: exists ? "DELETE" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ target_type: targetType, item_id: itemId }),
        }).catch(() => {});
      }
    },
    [isAuthenticated, isWishlisted]
  );

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const subtotalPiasters = cart.reduce((acc, item) => {
    const unitPrice = item.variant?.price_piasters ?? item.product.price_piasters;
    return acc + unitPrice * item.quantity;
  }, 0);

  return (
    <StoreContext.Provider
      value={{
        cart,
        wishlist,
        cartCount,
        subtotalPiasters,
        isAuthenticated,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCartLocal,
        toggleWishlist,
        isWishlisted,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
