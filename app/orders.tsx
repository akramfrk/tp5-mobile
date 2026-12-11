import { ScrollView, Text, View } from "react-native";
import { Link } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useOrders } from "@/hooks/queries";
import { authClient } from "@/auth/client";
import { Button, Heading, Loading, Notice, formatPrice } from "@/components/ui";
import { ROUTES } from "@/routes";

export default function OrdersScreen() {
  const session = authClient.useSession();
  const orders = useOrders(!!session.data?.user);
  if (session.isPending || orders.isLoading)
    return <Loading label="Gathering your orders…" />;
  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={["top"]}>
      <ScrollView
        contentContainerStyle={{
          padding: 20,
          paddingTop: 16,
          paddingBottom: 32,
        }}
      >
        <Heading
          eyebrow="The good things you chose"
          title="Your orders"
          description="A history of every order, all together."
        />
        {!session.data?.user ? (
          <Notice
            title="Sign in to see your orders"
            action={
              <Link href={ROUTES.login} asChild>
                <Button title="Sign in" />
              </Link>
            }
          />
        ) : null}
        {session.data?.user && orders.isError ? (
          <Notice
            title="Orders are unavailable"
            detail="Please check your connection and try again."
            action={
              <Button
                title="Try again"
                variant="secondary"
                onPress={() => void orders.refetch()}
              />
            }
          />
        ) : null}
        {session.data?.user && orders.data?.length === 0 ? (
          <Notice
            title="Your story starts here"
            detail="When you place an order, you’ll find its details here."
            action={
              <Link href={ROUTES.home} asChild>
                <Button title="Explore the collection" />
              </Link>
            }
          />
        ) : null}
        <View className="gap-3">
          {orders.data?.map((order) => (
            <View
              key={order._id}
              className="rounded-card border border-line bg-surface p-5"
            >
              <View className="flex-row items-center justify-between">
                <Text className="font-semibold capitalize text-ink">
                  {order.status}
                </Text>
                <Text className="text-xs text-muted">
                  {new Date(order.createdAt).toLocaleDateString()}
                </Text>
              </View>
              <Text className="mt-1 text-xs text-muted">
                Order {order._id.slice(-8).toUpperCase()}
              </Text>
              <View className="my-4 h-px bg-line" />
              {order.items.map((item, index) => (
                <View
                  key={`${item.productId}-${index}`}
                  className="mb-2 flex-row justify-between"
                >
                  <Text
                    numberOfLines={1}
                    className="mr-4 flex-1 text-sm text-text-secondary"
                  >
                    {item.quantity} × {item.title}
                  </Text>
                  <Text className="text-sm text-ink">
                    {formatPrice(item.price * item.quantity, order.currency)}
                  </Text>
                </View>
              ))}
              <View className="mt-2 flex-row justify-between">
                <Text className="font-semibold text-ink">Total</Text>
                <Text className="font-semibold text-primary">
                  {formatPrice(order.total, order.currency)}
                </Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
