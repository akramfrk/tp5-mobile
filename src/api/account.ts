import { client } from "./client";
import type { Profile } from "@/types";

export const getProfile = async () =>
  (await client.get<Profile>("/account")).data;
