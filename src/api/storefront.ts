import { client } from "./client";
import type { StorefrontConfig } from "@/types";

export const getStorefront = async () =>
  (await client.get<StorefrontConfig>("/storefront")).data;
