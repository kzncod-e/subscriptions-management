import "@/global.css";

import { FlatList, Image, Text, View } from "react-native";
import { styled } from "nativewind";

import { SafeAreaView as RnSafeAreaView } from "react-native-safe-area-context";
import images from "@/constants/images";
import {
  HOME_BALANCE,
  HOME_SUBSCRIPTIONS,
  HOME_USER,
  UPCOMING_SUBSCRIPTIONS,
} from "@/constants/data";
import { formatCurrency } from "@/lib/utils";
import { icons } from "@/constants/icons";
import dayjs from "dayjs";
import ListHeading from "../components/listHeading";
import UpcomingSubscriptionCard from "../components/upcomingSubscriptiomCard";

import SubscriptionCard from "../components/SubscriptionCard";
import { useState } from "react";
import { useUser } from "@clerk/expo";
import { getDisplayNameFromEmail } from "@/lib/auth";
const SafeAreaView = styled(RnSafeAreaView);
export default function App() {
  const [expandedSubscriptionId, setExpandedSubscriptionId] = useState<
    string | null
  >(null);
  const { user } = useUser();

  const userName =
    user?.firstName ||
    user?.fullName ||
    getDisplayNameFromEmail(user?.primaryEmailAddress?.emailAddress) ||
    HOME_USER.name;

  return (
    <SafeAreaView className="flex-1 p-5 bg-background">
      <FlatList
        ListHeaderComponent={() => (
          <>
            <View className="home-header">
              <View className="home-user">
                <Image className="home-avatar" source={images.avatar} />
                <Text className="home-user-name">{userName}</Text>
              </View>
              <Image className="home-add-icon" source={icons.add} />
            </View>
            <View className="home-balance-card">
              <Text className="home-balance-label">Balance</Text>
              <View className="home-balance-row">
                <Text className="home-balance-amount">
                  {formatCurrency(HOME_BALANCE.amount)}
                </Text>
                <Text className="home-balance-date">
                  {dayjs(HOME_BALANCE.nextRenewalDate).format("MM/DD")}
                </Text>
              </View>
            </View>

            <View className="mb-5">
              <ListHeading title="Upcoming" />
              <FlatList
                data={UPCOMING_SUBSCRIPTIONS}
                renderItem={({ item }) => (
                  <UpcomingSubscriptionCard {...item} />
                )}
                keyExtractor={(item) => item.id}
                horizontal
                ListEmptyComponent={
                  <Text className="home-empty-state">
                    No upcoming subscriptions
                  </Text>
                }
                showsHorizontalScrollIndicator={false}
              />
            </View>
            <ListHeading title="All Subscriptions" />
          </>
        )}
        data={HOME_SUBSCRIPTIONS}
        renderItem={({ item }) => (
          <SubscriptionCard
            {...item}
            expanded={expandedSubscriptionId === item.id}
            onPress={() =>
              setExpandedSubscriptionId(
                expandedSubscriptionId === item.id ? null : item.id,
              )
            }
          />
        )}
        keyExtractor={(item) => item.id}
        extraData={expandedSubscriptionId}
        ItemSeparatorComponent={() => <View className="h-4"></View>}
        showsHorizontalScrollIndicator={true}
        contentContainerClassName="pb-3"
      />
    </SafeAreaView>
  );
}
