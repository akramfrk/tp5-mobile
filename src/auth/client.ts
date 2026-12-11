import { createAuthClient } from "better-auth/react";
import { expoClient } from "@better-auth/expo/client";
import * as SecureStore from "expo-secure-store";
import { APP_SCHEME, AUTH_BASE_URL } from "@/config/env";
import { wakeAwareFetch } from "./wakeFetch";

export const authClient = createAuthClient({
  baseURL: AUTH_BASE_URL,
  fetchOptions: { customFetchImpl: wakeAwareFetch },
  plugins: [
    expoClient({
      scheme: APP_SCHEME,
      storagePrefix: "morrow",
      storage: SecureStore,
    }),
  ],
});
