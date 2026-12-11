import { useState } from "react";
import { Image, Pressable, ScrollView, Text, View } from "react-native";
import { Link, Stack, useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useProduct } from "@/hooks/queries";
import { Button, Loading, formatPrice } from "@/components/ui";
import { productImages, productTitle } from "@/types";
import { useCartStore } from "@/store/cart";
import colors from "@/theme/colors.json";
import { ROUTES } from "@/routes";

export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = useProduct(id);
  const add = useCartStore((state) => state.add);
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  if (query.isLoading) return <Loading label="Finding this piece…" />;
  if (!query.data)
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-canvas">
        <Text className="text-ink">Product not found.</Text>
      </SafeAreaView>
    );
  const product = query.data;
  const images = productImages(product);
  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={["top"]}>
      <Stack.Screen
        options={{
          headerShown: true,
          title: "",
          headerTransparent: true,
          headerTintColor: colors.ink,
        }}
      />
      <ScrollView contentContainerStyle={{ paddingBottom: 36 }}>
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
        >
          {images.map((image, i) => (
            <Image
              key={`${image}-${i}`}
              source={{ uri: image }}
              className="h-[390px] w-screen bg-surface-muted"
              resizeMode="cover"
            />
          ))}
          {!images.length ? (
            <View className="h-[390px] w-screen bg-surface-muted" />
          ) : null}
        </ScrollView>
        <View className="px-5 pt-6">
          <Text className="text-[11px] font-bold uppercase tracking-[2px] text-accent">
            {product.category}
          </Text>
          <Text className="mt-2 font-editorial text-3xl text-ink">
            {productTitle(product)}
          </Text>
          <Text className="mt-2 text-xl font-semibold text-primary">
            {formatPrice(product.price, product.currency)}
          </Text>
          <Text className="mt-5 text-base leading-7 text-text-secondary">
            {product.description}
          </Text>
          <View className="mt-6 flex-row items-center justify-between rounded-xl border border-line bg-surface p-4">
            <View>
              <Text className="font-semibold text-ink">Available stock</Text>
              <Text className="mt-1 text-sm text-muted">
                {product.stock > 0
                  ? `${product.stock} ready to ship`
                  : "Currently sold out"}
              </Text>
            </View>
            <View className="flex-row items-center gap-4">
              <Pressable
                disabled={quantity <= 1}
                onPress={() => setQuantity((q) => Math.max(1, q - 1))}
                className="h-9 w-9 items-center justify-center rounded-full bg-surface-muted"
              >
                <Text className="text-lg text-ink">−</Text>
              </Pressable>
              <Text className="min-w-4 text-center font-semibold text-ink">
                {quantity}
              </Text>
              <Pressable
                disabled={quantity >= product.stock}
                onPress={() =>
                  setQuantity((q) => Math.min(product.stock, q + 1))
                }
                className="h-9 w-9 items-center justify-center rounded-full bg-surface-muted"
              >
                <Text className="text-lg text-ink">+</Text>
              </Pressable>
            </View>
          </View>
          <Button
            title={product.stock ? "Add to bag" : "Sold out"}
            disabled={!product.stock}
            className="mt-5"
            onPress={() => {
              add(product, quantity);
              router.push(ROUTES.cart);
            }}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
