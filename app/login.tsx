import { useState } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { Link, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { authClient } from "@/auth/client";
import { Button, Field } from "@/components/ui";
import { ROUTES } from "@/routes";

export default function LoginScreen() {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  const submit = async () => {
    setBusy(true);
    try {
      const result =
        mode === "signin"
          ? await authClient.signIn.email({ email: email.trim(), password })
          : await authClient.signUp.email({
              name: name.trim(),
              email: email.trim(),
              password,
            });
      if (result.error)
        throw new Error(
          result.error.message || "We could not complete sign in.",
        );
      router.replace(ROUTES.account);
    } catch (error) {
      Alert.alert(
        "Sign in didn’t work",
        error instanceof Error
          ? error.message
          : "Please check your details and try again.",
      );
    } finally {
      setBusy(false);
    }
  };

  const google = async () => {
    setBusy(true);
    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: ROUTES.account,
      });
      if (result.error)
        throw new Error(
          result.error.message || "Google sign in could not start.",
        );
      router.replace(ROUTES.account);
    } catch (error) {
      Alert.alert(
        "Google sign in didn’t work",
        error instanceof Error ? error.message : "Please try again.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={["top", "bottom"]}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: "center",
          padding: 22,
        }}
      >
        <Link href={ROUTES.account} asChild>
          <Pressable className="mb-5 self-start">
            <Text className="text-sm font-semibold text-primary">
              ‹ Back to account
            </Text>
          </Pressable>
        </Link>
        <View className="rounded-card border border-line bg-surface p-6 shadow-panel">
          <Text className="text-[10px] font-bold uppercase tracking-[2px] text-accent">
            Your Morrow account
          </Text>
          <Text className="mt-2 font-editorial text-3xl text-ink">
            {mode === "signin" ? "Welcome back" : "Make room for good things"}
          </Text>
          <Text className="mb-6 mt-2 text-sm leading-5 text-text-secondary">
            {mode === "signin"
              ? "Sign in to see your orders and continue shopping."
              : "Create an account to keep all your orders together."}
          </Text>
          {mode === "signup" ? (
            <Field label="Name" value={name} onChangeText={setName} />
          ) : null}
          <Field
            label="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <Field
            label="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
          <Button
            title={
              busy
                ? "Please wait…"
                : mode === "signin"
                  ? "Sign in"
                  : "Create account"
            }
            disabled={
              busy ||
              !email.trim() ||
              password.length < 8 ||
              (mode === "signup" && !name.trim())
            }
            onPress={() => void submit()}
          />
          <View className="my-5 flex-row items-center gap-3">
            <View className="h-px flex-1 bg-line" />
            <Text className="text-xs text-muted">or continue with</Text>
            <View className="h-px flex-1 bg-line" />
          </View>
          <Button
            title="Continue with Google"
            disabled={busy}
            variant="secondary"
            onPress={() => void google()}
          />
          <Pressable
            onPress={() =>
              setMode((current) => (current === "signin" ? "signup" : "signin"))
            }
            className="mt-5 items-center"
          >
            <Text className="text-sm text-text-secondary">
              {mode === "signin"
                ? "New to Morrow? "
                : "Already have an account? "}
              <Text className="font-semibold text-primary">
                {mode === "signin" ? "Create an account" : "Sign in"}
              </Text>
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
