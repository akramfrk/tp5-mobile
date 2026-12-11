export type Product = {
  _id: string;
  name: string;
  title?: string;
  description: string;
  price: number;
  currency?: string;
  category: string;
  imageUrl?: string;
  image?: string;
  images?: string[];
  stock: number;
  rating?: { rate: number; count: number };
};

export type CartItem = {
  id: string;
  title: string;
  price: number;
  image: string;
  qty: number;
  stock: number;
};

export type Order = {
  _id: string;
  status: string;
  currency: string;
  total: number;
  createdAt: string;
  items: Array<{
    productId: string;
    title: string;
    image: string;
    price: number;
    quantity: number;
  }>;
};

export type Profile = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
};
export type StorefrontConfig = {
  brand: { name: string; descriptor: string };
  announcement: string;
  currency: string;
  hero: {
    eyebrow: string;
    title: string;
    description: string;
    image: string;
    imageAlt: string;
    actionLabel: string;
    actionHref: string;
    noteTitle: string;
    note: string;
  };
  benefits: Array<{ icon: string; title: string; copy: string }>;
  collectionsHeading: { eyebrow: string; title: string };
  productsHeading: { eyebrow: string; title: string; description: string };
  collections: Array<{
    category: string;
    title: string;
    note: string;
    image: string;
  }>;
};

export const productTitle = (product: Product) => product.title ?? product.name;
export const productImages = (product: Product) => {
  const images = product.images?.filter(Boolean) ?? [];
  if (images.length) return [...new Set(images)];
  const legacy = product.image ?? product.imageUrl;
  return legacy ? [legacy] : [];
};
