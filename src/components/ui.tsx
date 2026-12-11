import type { PropsWithChildren, ReactNode } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { Link } from "expo-router";
import colors from "@/theme/colors.json";
import { ROUTES } from "@/routes";

export function Page({
  children,
  className = "",
}: PropsWithChildren<{ className?: string }>) {
  return <View className={`flex-1 bg-canvas ${className}`}>{children}</View>;
}

export function Button({
  title,
  onPress,
  disabled,
  variant = "primary",
  className = "",
}: {
  title: string;
  onPress?: () => void;
  disabled?: boolean;
  variant?: "primary" | "secondary";
  className?: string;
}) {
  const base =
    variant === "primary"
      ? "bg-primary"
      : "border border-primary bg-transparent";
  const textColor = variant === "primary" ? "text-white" : "text-primary";
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      className={`min-h-12 items-center justify-center rounded-full px-5 ${base} ${disabled ? "opacity-45" : ""} ${className}`}
    >
      <Text className={`text-sm font-semibold ${textColor}`}>{title}</Text>
    </Pressable>
  );
}

export function Heading({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
}) {
  return (
    <View className="mb-5 gap-1">
      {eyebrow ? (
        <Text className="text-[11px] font-bold uppercase tracking-[2px] text-accent">
          {eyebrow}
        </Text>
      ) : null}
      <Text className="font-editorial text-[30px] leading-9 text-ink">
        {title}
      </Text>
      {description ? (
        <Text className="mt-1 text-sm leading-5 text-text-secondary">
          {description}
        </Text>
      ) : null}
    </View>
  );
}

export function ProductCard({
  product,
}: {
  product: import("@/types").Product;
}) {
  const image = (
    product.images?.[0] ||
    product.image ||
    product.imageUrl ||
    ""
  ).trim();
  return (
    <Link href={ROUTES.product(product._id)} asChild>
      <Pressable className="mb-4 flex-1 overflow-hidden rounded-card border border-line bg-surface shadow-panel">
        {image ? (
          <Image
            source={{ uri: image }}
            className="h-44 w-full bg-surface-muted"
            resizeMode="cover"
          />
        ) : (
          <View className="h-44 bg-surface-muted" />
        )}
        <View className="gap-1 p-3">
          <Text className="text-[10px] font-bold uppercase tracking-[1.5px] text-accent">
            {product.category}
          </Text>
          <Text numberOfLines={1} className="font-semibold text-ink">
            {product.title || product.name}
          </Text>
          <View className="mt-1 flex-row items-center justify-between">
            <Text className="font-semibold text-primary">
              {formatPrice(product.price, product.currency)}
            </Text>
            <Text className="text-xs text-muted">
              {product.stock > 0 ? `${product.stock} left` : "Sold out"}
            </Text>
          </View>
        </View>
      </Pressable>
    </Link>
  );
}

export function formatPrice(value: number, currency?: string) {
  if (!currency) return new Intl.NumberFormat().format(value);
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency,
    }).format(value);
  } catch {
    return `${currency} ${value.toFixed(2)}`;
  }
}

export function Field({
  label,
  value,
  onChangeText,
  secureTextEntry,
  keyboardType,
  autoCapitalize,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  secureTextEntry?: boolean;
  keyboardType?: "default" | "email-address";
  autoCapitalize?: "none" | "sentences";
}) {
  return (
    <View className="mb-4 gap-2">
      <Text className="text-sm font-medium text-text-strong">{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        className="h-12 rounded-xl border border-line bg-surface px-4 text-ink"
        placeholderTextColor={colors.muted}
      />
    </View>
  );
}

export function Loading({ label = "Loading your store…" }: { label?: string }) {
  return (
    <View className="flex-1 items-center justify-center gap-3 bg-canvas">
      <ActivityIndicator color={colors.primary} />
      <Text className="text-sm text-muted">{label}</Text>
    </View>
  );
}

export function Notice({
  title,
  detail,
  action,
}: {
  title: string;
  detail?: string;
  action?: ReactNode;
}) {
  return (
    <View className="items-center rounded-card border border-line bg-surface p-6">
      <Text className="text-center text-lg font-semibold text-ink">
        {title}
      </Text>
      {detail ? (
        <Text className="mt-2 text-center text-sm leading-5 text-text-secondary">
          {detail}
        </Text>
      ) : null}
      {action ? <View className="mt-5 w-full">{action}</View> : null}
    </View>
  );
}

export function SmallLabel({ children }: PropsWithChildren) {
  return (
    <Text className="text-[10px] font-bold uppercase tracking-[1.6px] text-muted">
      {children}
    </Text>
  );
}
