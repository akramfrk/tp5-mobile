import { Image, Pressable, ScrollView, Text, View } from "react-native";
import { Link, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { authClient } from "@/auth/client";
import { useProfile } from "@/hooks/queries";
import { Button, Heading, Loading } from "@/components/ui";
import { ROUTES } from "@/routes";

export default function AccountScreen() {
  const session = authClient.useSession();
  const isSignedIn = !!session.data?.user;
  const profile = useProfile(isSignedIn);
  const router = useRouter();
  const user = profile.data || session.data?.user;
  const initial =
    user?.name?.trim()?.[0]?.toUpperCase() ||
    user?.email?.[0]?.toUpperCase() ||
    "M";

  if (session.isPending) return <Loading label="Checking your account…" />;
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
          eyebrow="A little more personal"
          title="Your account"
          description="Your details, orders, and all the things you’ve chosen."
        />
        {!isSignedIn ? (
          <View className="rounded-card border border-line bg-surface p-6">
            <Text className="font-editorial text-2xl text-ink">
              Welcome to Morrow
            </Text>
            <Text className="mt-2 text-sm leading-5 text-text-secondary">
              Sign in to keep track of orders and save your place in the
              collection.
            </Text>
            <Link href={ROUTES.login} asChild>
              <Pressable className="mt-5 min-h-12 items-center justify-center rounded-full bg-primary">
                <Text className="font-semibold text-white">
                  Sign in or create an account
                </Text>
              </Pressable>
            </Link>
          </View>
        ) : (
          <>
            <View className="items-center rounded-card border border-line bg-surface p-6">
              {user?.image ? (
                <Image
                  source={{ uri: user.image }}
                  className="h-20 w-20 rounded-full"
                />
              ) : (
                <View className="h-20 w-20 items-center justify-center rounded-full bg-accent">
                  <Text className="text-3xl font-semibold text-white">
                    {initial}
                  </Text>
                </View>
              )}
              <Text className="mt-4 text-lg font-semibold text-ink">
                {user?.name || "Welcome"}
              </Text>
              <Text className="mt-1 text-sm text-muted">{user?.email}</Text>
            </View>
            <View className="mt-5 gap-3 rounded-card border border-line bg-surface p-4">
              <Link href={ROUTES.orders} asChild>
                <Pressable className="flex-row items-center justify-between py-2">
                  <View>
                    <Text className="font-semibold text-ink">Your orders</Text>
                    <Text className="mt-1 text-xs text-muted">
                      Track all your recent purchases
                    </Text>
                  </View>
                  <Text className="text-lg text-accent">›</Text>
                </Pressable>
              </Link>
              <View className="h-px bg-line" />
              <Pressable
                onPress={async () => {
                  await authClient.signOut();
                  router.replace(ROUTES.account);
                }}
                className="py-2"
              >
                <Text className="font-semibold text-error">Sign out</Text>
              </Pressable>
            </View>
            {profile.isError ? (
              <Text className="mt-3 text-sm text-muted">
                Your account details could not be refreshed. Your session is
                still active.
              </Text>
            ) : null}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
