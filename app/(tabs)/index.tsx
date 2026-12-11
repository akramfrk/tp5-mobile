import { useMemo, useRef, useState } from "react";
import {
  FlatList,
  ImageBackground,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { Link } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useProducts, useStorefront } from "@/hooks/queries";
import { Heading, Loading, ProductCard } from "@/components/ui";
import { ROUTES } from "@/routes";
import type { Product } from "@/types";

export default function DiscoverScreen() {
  const storefront = useStorefront();
  const products = useProducts();
  const [category, setCategory] = useState("All");
  const [collectionOffset, setCollectionOffset] = useState(0);
  const productList = useRef<FlatList<Product>>(null);
  const categories = useMemo(
    () => [
      "All",
      ...new Set(
        (products.data || []).map((item) => item.category).filter(Boolean),
      ),
    ],
    [products.data],
  );
  const filtered = useMemo(
    () =>
      category === "All"
        ? products.data || []
        : (products.data || []).filter((item) => item.category === category),
    [category, products.data],
  );
  if (storefront.isLoading && products.isLoading) return <Loading />;

  const hero = storefront.data?.hero;
  const brand = storefront.data?.brand;
  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={["top"]}>
      <FlatList
        ref={productList}
        data={filtered}
        numColumns={2}
        keyExtractor={(item) => item._id}
        columnWrapperStyle={{ gap: 12, paddingHorizontal: 18 }}
        contentContainerStyle={{ paddingBottom: 32 }}
        ListHeaderComponent={
          <View>
            <View className="flex-row items-center justify-between px-5 pb-4 pt-2">
              <View>
                <Text className="font-editorial text-2xl text-primary">
                  {brand?.name || "Morrow"}
                </Text>
                <Text className="text-[10px] font-bold uppercase tracking-[2px] text-muted">
                  {brand?.descriptor || "Thoughtful essentials"}
                </Text>
              </View>
              <Link href={ROUTES.cart} asChild>
                <Pressable className="rounded-full border border-line bg-surface px-4 py-2">
                  <Text className="text-sm font-semibold text-primary">
                    Your bag
                  </Text>
                </Pressable>
              </Link>
            </View>
            {hero ? (
              <ImageBackground
                source={{ uri: hero.image }}
                imageStyle={{ borderRadius: 22, opacity: 0.62 }}
                className="mx-4 mb-8 min-h-[300px] justify-end overflow-hidden bg-hero p-6"
              >
                <View className="absolute inset-0 rounded-[22px] bg-primary/20" />
                <View className="max-w-[300px] gap-2">
                  <Text className="text-[10px] font-bold uppercase tracking-[2px] text-accent">
                    {hero.eyebrow}
                  </Text>
                  <Text className="font-editorial text-4xl leading-[42px] text-ink">
                    {hero.title}
                  </Text>
                  <Text className="text-sm leading-5 text-text-strong">
                    {hero.description}
                  </Text>
                  <Pressable
                    onPress={() =>
                      productList.current?.scrollToOffset({
                        offset: collectionOffset,
                        animated: true,
                      })
                    }
                    className="mt-2 self-start rounded-full bg-primary px-5 py-3"
                  >
                    <Text className="text-sm font-semibold text-white">
                      {hero.actionLabel}
                    </Text>
                  </Pressable>
                </View>
              </ImageBackground>
            ) : null}
            <View
              onLayout={({ nativeEvent }) =>
                setCollectionOffset(nativeEvent.layout.y)
              }
            >
              <View className="px-5">
                <Heading
                  eyebrow={
                    storefront.data?.productsHeading.eyebrow ||
                    "Considered objects"
                  }
                  title={
                    storefront.data?.productsHeading.title ||
                    "Made for the everyday"
                  }
                  description={storefront.data?.productsHeading.description}
                />
              </View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{
                  gap: 8,
                  paddingHorizontal: 18,
                  paddingBottom: 18,
                }}
              >
                {categories.map((item) => (
                  <Pressable
                    key={item}
                    onPress={() => setCategory(item)}
                    className={`rounded-full px-4 py-2 ${category === item ? "bg-primary" : "border border-line bg-surface"}`}
                  >
                    <Text
                      className={`text-xs font-semibold ${category === item ? "text-white" : "text-text-secondary"}`}
                    >
                      {item}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          </View>
        }
        renderItem={({ item }) => <ProductCard product={item} />}
        ListEmptyComponent={
          <View className="px-5">
            {products.isError ? (
              <Text className="text-sm text-error">
                Products are unavailable right now. Pull down to try again.
              </Text>
            ) : (
              <Text className="text-sm text-muted">
                No products to show yet.
              </Text>
            )}
          </View>
        }
        refreshing={products.isRefetching}
        onRefresh={() => {
          void products.refetch();
          void storefront.refetch();
        }}
      />
    </SafeAreaView>
  );
}
