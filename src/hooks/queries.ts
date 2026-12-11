import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getProduct, getProducts } from "@/api/products";
import { getStorefront } from "@/api/storefront";
import { createOrder, getOrders } from "@/api/orders";
import { getProfile } from "@/api/account";
import { useCartStore } from "@/store/cart";

export const useProducts = () =>
  useQuery({ queryKey: ["products"], queryFn: getProducts });
export const useProduct = (id: string) =>
  useQuery({
    queryKey: ["products", id],
    queryFn: () => getProduct(id),
    enabled: !!id,
  });
export const useStorefront = () =>
  useQuery({ queryKey: ["storefront"], queryFn: getStorefront });
export const useProfile = (enabled: boolean) =>
  useQuery({ queryKey: ["profile"], queryFn: getProfile, enabled });
export const useOrders = (enabled: boolean) =>
  useQuery({ queryKey: ["orders"], queryFn: getOrders, enabled });

export const useCreateOrder = () => {
  const queryClient = useQueryClient();
  const clearCart = useCartStore((state) => state.clear);
  return useMutation({
    mutationFn: createOrder,
    onSuccess: () => {
      clearCart();
      void queryClient.invalidateQueries({ queryKey: ["orders"] });
      void queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });
};
