import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { CartItem, Product } from "@/types";
import { productImages, productTitle } from "@/types";

type CartState = {
  items: CartItem[];
  add: (product: Product, quantity?: number) => void;
  setQuantity: (id: string, quantity: number) => void;
  remove: (id: string) => void;
  clear: () => void;
};

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      add: (product, quantity = 1) =>
        set((state) => {
          const existing = state.items.find((item) => item.id === product._id);
          if (existing) {
            return {
              items: state.items.map((item) =>
                item.id === product._id
                  ? {
                      ...item,
                      qty: Math.min(item.stock, item.qty + quantity),
                      stock: product.stock,
                    }
                  : item,
              ),
            };
          }
          return {
            items: [
              ...state.items,
              {
                id: product._id,
                title: productTitle(product),
                price: product.price,
                image: productImages(product)[0] || "",
                qty: Math.max(1, Math.min(product.stock, quantity)),
                stock: product.stock,
              },
            ],
          };
        }),
      setQuantity: (id, quantity) =>
        set((state) => ({
          items: state.items
            .map((item) =>
              item.id === id
                ? { ...item, qty: Math.min(item.stock, quantity) }
                : item,
            )
            .filter((item) => item.qty > 0),
        })),
      remove: (id) =>
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        })),
      clear: () => set({ items: [] }),
    }),
    { name: "morrow-cart", storage: createJSONStorage(() => AsyncStorage) },
  ),
);
