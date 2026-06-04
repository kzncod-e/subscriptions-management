import { styled } from "nativewind";
import type { PropsWithChildren } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView as RnSafeAreaView } from "react-native-safe-area-context";

const SafeAreaView = styled(RnSafeAreaView);

type AuthShellProps = PropsWithChildren<{
  title: string;
  subtitle: string;
}>;

export default function AuthShell({
  title,
  subtitle,
  children,
}: AuthShellProps) {
  return (
    <SafeAreaView className="auth-safe-area">
      <KeyboardAvoidingView
        className="auth-screen"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          className="auth-scroll"
          contentContainerClassName="auth-content"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* ── Brand header ──────────────────────────────────────── */}
          <View className="auth-brand-block">
            {/* Decorative background pattern — sits behind all content */}
            <View
              className="absolute inset-x-0 top-0 h-52"
              pointerEvents="none"
            ></View>

            {/* Logo mark + wordmark */}
            <View className="auth-logo-wrap">
              <View className="auth-logo-mark">
                <Text className="auth-logo-mark-text">R</Text>
              </View>
              <View>
                <Text className="auth-wordmark mb-2">Recurly</Text>
                <Text className="auth-wordmark-sub">Smart billing</Text>
              </View>
            </View>

            {/* Screen title + subtitle */}
            <Text className="auth-title text-center">{title}</Text>
            <Text className="auth-subtitle">{subtitle}</Text>
          </View>

          {/* ── Auth card ─────────────────────────────────────────── */}
          <View className="auth-card">{children}</View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
