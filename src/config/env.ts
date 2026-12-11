const rawApiUrl = process.env.EXPO_PUBLIC_API_URL?.trim();

if (!rawApiUrl) {
  throw new Error(
    "EXPO_PUBLIC_API_URL is missing. Add it to mobile/.env before starting Expo.",
  );
}

export const API_BASE_URL = rawApiUrl.replace(/\/$/, "");
export const AUTH_BASE_URL = API_BASE_URL.replace(/\/api$/, "");
export const APP_SCHEME = "morrow";
