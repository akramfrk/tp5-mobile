import { Image, Pressable, ScrollView, Text, View } from "react-native";
import { Link, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useCartStore } from "@/store/cart";
import { Button, Heading, Notice, formatPrice } from "@/components/ui";
import { useCreateOrder, useStorefront } from "@/hooks/queries";
import { authClient } from "@/auth/client";
import { ROUTES } from "@/routes";

export default function CartScreen() {
  const items = useCartStore((state) => state.items);
  const setQuantity = useCartStore((state) => state.setQuantity);
  const remove = useCartStore((state) => state.remove);
  const session = authClient.useSession();
  const createOrder = useCreateOrder();
  const storefront = useStorefront();
  const router = useRouter();
  const total = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const currency = storefront.data?.currency;

  const checkout = () => {
    if (!session.data?.user) {
      router.push(ROUTES.login);
      return;
    }
    createOrder.mutate(items, {
      onSuccess: () => router.push(ROUTES.account),
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={["top"]}>
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 16,
          paddingBottom: 32,
        }}
      >
        <Heading
          eyebrow="Your edit"
          title="Shopping bag"
          description="A few good things, gathered in one place."
        />
        {!items.length ? (
          <Notice
            title="Your bag is taking a quiet moment"
            detail="Explore the collection and find something made to last."
            action={
              <Link href={ROUTES.home} asChild>
                <Pressable className="min-h-12 items-center justify-center rounded-full bg-primary">
                  <Text className="font-semibold text-white">
                    Discover the collection
                  </Text>
                </Pressable>
              </Link>
            }
          />
        ) : (
          <>
            <View className="gap-3">
              {items.map((item) => (
                <View
                  key={item.id}
                  className="flex-row rounded-card border border-line bg-surface p-3"
                >
                  {item.image ? (
                    <Image
                      source={{ uri: item.image }}
                      className="h-24 w-20 rounded-xl bg-surface-muted"
                      resizeMode="cover"
                    />
                  ) : (
                    <View className="h-24 w-20 rounded-xl bg-surface-muted" />
                  )}
                  <View className="ml-3 flex-1 justify-between py-1">
                    <View>
                      <Text
                        numberOfLines={1}
                        className="font-semibold text-ink"
                      >
                        {item.title}
                      </Text>
                      <Text className="mt-1 text-sm text-primary">
                        {formatPrice(item.price, currency)}
                      </Text>
                    </View>
                    <View className="flex-row items-center justify-between">
                      <View className="flex-row items-center gap-3">
                        <Pressable
                          onPress={() => setQuantity(item.id, item.qty - 1)}
                          className="h-8 w-8 items-center justify-center rounded-full bg-surface-muted"
                        >
                          <Text className="text-ink">−</Text>
                        </Pressable>
                        <Text className="text-sm font-medium text-ink">
                          {item.qty}
                        </Text>
                        <Pressable
                          disabled={item.qty >= item.stock}
                          onPress={() => setQuantity(item.id, item.qty + 1)}
                          className="h-8 w-8 items-center justify-center rounded-full bg-surface-muted"
                        >
                          <Text className="text-ink">+</Text>
                        </Pressable>
                      </View>
                      <Pressable onPress={() => remove(item.id)}>
                        <Text className="text-xs font-semibold text-muted">
                          Remove
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                </View>
              ))}
            </View>
            <View className="mt-6 rounded-card border border-line bg-surface p-5">
              <View className="flex-row justify-between">
                <Text className="text-text-secondary">Subtotal</Text>
                <Text className="font-semibold text-ink">
                  {formatPrice(total, currency)}
                </Text>
              </View>
              <Text className="mt-2 text-xs leading-5 text-muted">
                Shipping and taxes are confirmed when your order is placed.
              </Text>
              {createOrder.isError ? (
                <Text className="mt-3 text-sm text-error">
                  {(createOrder.error as Error).message ||
                    "We could not place your order. Check available stock and try again."}
                </Text>
              ) : null}
              <Button
                title={
                  createOrder.isPending
                    ? "Placing your order…"
                    : session.data?.user
                      ? "Place order"
                      : "Sign in to continue"
                }
                disabled={createOrder.isPending}
                className="mt-5"
                onPress={checkout}
              />
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
