import { clsx } from "clsx";
import type { ComponentProps } from "react";
import { Pressable, Text, TextInput, View } from "react-native";

type AuthFieldProps = ComponentProps<typeof TextInput> & {
  label: string;
  error?: string;
  actionLabel?: string;
  onPressAction?: () => void;
  helperText?: string;
};

export default function AuthField({
  label,
  error,
  actionLabel,
  onPressAction,
  helperText,
  className,
  ...props
}: AuthFieldProps) {
  return (
    <View className="auth-field">
      <View className="flex-row items-center justify-between gap-3">
        <Text className="auth-label">{label}</Text>
        {actionLabel ? (
          <Pressable onPress={onPressAction} hitSlop={8}>
            <Text className="text-xs font-sans-semibold text-accent">
              {actionLabel}
            </Text>
          </Pressable>
        ) : null}
      </View>

      <TextInput
        {...props}
        className={clsx("auth-input", error && "auth-input-error", className)}
        placeholderTextColor="rgba(0, 0, 0, 0.45)"
      />

      {error ? <Text className="auth-error">{error}</Text> : null}
      {!error && helperText ? (
        <Text className="auth-helper">{helperText}</Text>
      ) : null}
    </View>
  );
}
