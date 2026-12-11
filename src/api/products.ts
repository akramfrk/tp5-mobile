import { client } from "./client";
import type { Product } from "@/types";

export const getProducts = async () =>
  (await client.get<Product[]>("/products")).data;
export const getProduct = async (id: string) =>
  (await client.get<Product>(`/products/${id}`)).data;
