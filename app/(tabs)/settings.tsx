import { useClerk, useUser } from "@clerk/expo";
import { styled } from "nativewind";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView as RnSafeAreaView } from "react-native-safe-area-context";

const SafeAreaView = styled(RnSafeAreaView);

export default function Settings() {
  const { signOut } = useClerk();
  const { user } = useUser();

  return (
    <SafeAreaView className="flex-1 bg-background p-5">
      <Text className="mb-2 text-3xl font-bold text-foreground">Settings</Text>
      <Text className="mb-8 text-base text-muted-foreground">
        Manage your account session.
      </Text>

      <View className="mb-6 rounded-2xl border border-border bg-card p-4">
        <Text className="mb-1 text-sm text-muted-foreground">Signed in as</Text>
        <Text className="text-base font-semibold text-foreground">
          {user?.primaryEmailAddress?.emailAddress ??
            user?.id ??
            "Unknown user"}
        </Text>
      </View>

      <Pressable
        onPress={() => signOut()}
        className="rounded-2xl bg-primary px-4 py-4"
      >
        <Text className="text-center font-semibold text-white">Sign out</Text>
      </Pressable>
    </SafeAreaView>
  );
}
