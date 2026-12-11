export const ROUTES = {
  home: "/" as const,
  cart: "/cart" as const,
  account: "/account" as const,
  login: "/login" as const,
  orders: "/orders" as const,
  product: (id: string) => ({
    pathname: "/product/[id]" as const,
    params: { id },
  }),
};
