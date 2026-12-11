import axios from "axios";
import { API_BASE_URL } from "@/config/env";
import { authClient } from "@/auth/client";

type WakeRetryConfig = { _wakeRetry?: boolean; _wakeStartedAt?: number };

export const client = axios.create({ baseURL: API_BASE_URL, timeout: 10_000 });

client.interceptors.request.use(async (config) => {
  const wakeConfig = config as typeof config & WakeRetryConfig;
  wakeConfig._wakeStartedAt ??= Date.now();
  try {
    const cookie = await authClient.getCookie();
    if (cookie) config.headers.set("Cookie", cookie);
  } catch {
    // Public endpoints remain usable before the native session is initialized.
  }
  return config;
});

client.interceptors.response.use(undefined, async (error) => {
  const config = error.config as
    (typeof error.config & WakeRetryConfig) | undefined;
  const retryableStatus = [502, 503, 504].includes(error.response?.status);
  const retryableNetwork =
    config?.method?.toLowerCase() === "get" &&
    ["ECONNABORTED", "ERR_NETWORK"].includes(error.code);
  if (!config || config._wakeRetry || (!retryableNetwork && !retryableStatus)) {
    throw error;
  }
  config._wakeRetry = true;
  const startedAt = config._wakeStartedAt || Date.now();
  while (Date.now() - startedAt < 60_000) {
    await new Promise((resolve) => setTimeout(resolve, 2_500));
    try {
      config.timeout = Math.max(
        1,
        Math.min(10_000, 60_000 - (Date.now() - startedAt)),
      );
      return await client.request(config);
    } catch (retryError) {
      error = retryError;
      if (error.response && ![502, 503, 504].includes(error.response.status))
        break;
      if (
        error.code &&
        (config.method?.toLowerCase() !== "get" ||
          !["ECONNABORTED", "ERR_NETWORK"].includes(error.code))
      )
        break;
    }
  }
  throw error;
});
