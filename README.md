# Morrow Mobile Storefront

The mobile package is the iOS and Android storefront. It is an Expo SDK 58 / React Native application written in TypeScript and consumes the same Express API as the web client.

## Stack

- Expo SDK 58, React Native 0.88 and TypeScript
- Expo Router for file-based navigation
- NativeWind for utility styling
- TanStack Query for server state and API cache
- Zustand for client state, with AsyncStorage persistence for the shopping bag
- Axios for REST requests
- Better Auth Expo client and SecureStore for authentication/session cookies
- Ionicons for the tab bar; the shared semantic palette is `src/theme/colors.json`

## Run locally

```sh
cd mobile
npm install
cp .env.example .env
npx expo start
```

Set the API base URL in `.env`:

```env
EXPO_PUBLIC_API_URL=http://YOUR_COMPUTER_LAN_IP:3000/api
```

Start the backend first. A simulator may reach the host using an emulator-specific address; a physical phone must use the computer’s LAN IP and share its Wi-Fi network. Do not use `localhost` from a physical phone: that points back to the phone. The backend must listen on a network interface reachable by the device, and local firewall rules must allow the API port.

For Google OAuth while the API runs locally, use a public HTTPS tunnel or the Render deployment. The Expo app’s API URL, Better Auth server URL, and host/browser flow must reach the same backend. Google’s authorized redirect URI is still the server callback, such as `https://YOUR-HOST/api/auth/callback/google`; Google does not redirect directly to `morrow://`. See [system-design.mdx](../docs/system-design.mdx#mobile-google-oauth-sequence).

## Screens and navigation

| Screen         | Route          | Behavior                                                   |
| -------------- | -------------- | ---------------------------------------------------------- |
| Discover       | `/`            | Store branding/hero, product list and category filters     |
| Product detail | `/product/:id` | Image gallery, stock-aware quantity picker and add-to-bag  |
| Shopping bag   | `/cart`        | Update/remove items; create an order for signed-in users   |
| Account        | `/account`     | Better Auth profile, initial-based avatar and sign out     |
| Sign in        | `/login`       | Email/password sign-in and registration, plus Google OAuth |
| Order history  | `/orders`      | Authenticated user’s order snapshots and totals            |

Expo Router route files live in `app/`; shared path constants are in `src/routes.ts`.

## State, API and authentication

| Layer                   | Responsibility                                                                      |
| ----------------------- | ----------------------------------------------------------------------------------- |
| `src/api/`              | Axios client and resource functions for products, storefront, account and orders    |
| `src/hooks/queries.ts`  | React Query queries/mutations, including order-success invalidation                 |
| `src/store/cart.ts`     | Zustand shopping bag persisted using AsyncStorage; limits quantities to known stock |
| `src/auth/client.ts`    | Better Auth Expo plugin, `morrow` scheme and SecureStore                            |
| `src/auth/wakeFetch.ts` | Auth request wait/retry behavior for Render cold starts                             |

Protected Axios requests read the Better Auth cookie from the Expo client and attach it to the `Cookie` header. Order creation sends product IDs and quantities only; the backend calculates totals and reserves stock from current database values. A successful order clears the local bag and refreshes product/order queries.

API requests wait for up to one minute on transient Render gateway errors. Safe GET network/time-out failures are retried; POST requests are retried for gateway responses but are not replayed after an ambiguous network timeout. Better Auth’s fetch adapter also waits through transient gateway responses; email/social sign-in does not run through Axios.

For Google sign-in, the app passes a relative callback route (`/account`). The Expo plugin converts it to the `morrow` deep link, and the screen navigates to the account page when the native sign-in flow returns. Keep `scheme` in `app.json`, `APP_SCHEME` in the app, and `EXPO_APP_SCHEME` on the backend aligned.

## Theme

`src/theme/colors.json` is the mobile source for palette values. `tailwind.config.js` maps these values to semantic NativeWind classes such as `bg-canvas`, `bg-primary`, `text-ink` and `border-line`. These tokens match the storefront palette in `frontend/src/global.css`.

## Scripts

```sh
npm start             # Expo dev server
npm run android       # Launch Android target
npm run ios           # Launch iOS target
npm run web           # Launch web target
npm run typecheck     # TypeScript check
```

When installing packages for SDK-specific native modules, use Expo’s compatible package versions. After changing `app.json`, native packages or Metro/Babel configuration, restart with `npx expo start --clear`.

## Source map

```text
app/                   Expo Router screens and tab layout
src/api/               Axios API functions and shared client
src/auth/              Better Auth Expo client and cold-start fetch adapter
src/components/         Shared NativeWind UI primitives
src/hooks/              TanStack Query hooks
src/store/              Persisted Zustand cart
src/theme/colors.json   Semantic palette
```
