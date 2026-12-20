import { router } from "expo-router";
import React, { useCallback, useMemo } from "react";
import { FlatList, RefreshControl, Text, View } from "react-native";
import { ScreenContainer } from "@/src/components/layout/ScreenContainer";
import { EmptyState } from "@/src/components/ui/EmptyState";
import { Skeleton } from "@/src/components/ui/Skeleton";
import { COLORS } from "@/src/config/theme";
import { RegisteredSessionCard } from "@/src/features/sessions/RegisteredSessionCard";
import { useGetRegisteredSessionsQuery } from "@/src/store/endpoints/session.api";

export default function RegisteredSessionsScreen() {
  const { data, isLoading, isFetching, isError, refetch } =
    useGetRegisteredSessionsQuery();

  const registrations = useMemo(() => data?.data ?? [], [data]);

  const handleReschedule = useCallback((sessionId: string) => {
    router.push({ pathname: "/(screens)/form", params: { id: sessionId } });
  }, []);

  return (
    <ScreenContainer>
      <View className="px-5 pt-4 pb-3">
        <Text className="font-poppins-bold text-2xl text-ink tracking-tight">
          My Bookings
        </Text>
        <Text
          className="font-poppins-regular text-xs text-ink-muted"
          style={{ fontVariant: ["tabular-nums"] }}
        >
          {registrations.length === 1
            ? "1 registered workshop"
            : `${registrations.length} registered workshops`}
        </Text>
      </View>

      {isLoading ? (
        <View className="gap-3.5 px-5 pt-2">
          <Skeleton className="h-36 w-full rounded-2xl" />
          <Skeleton className="h-36 w-full rounded-2xl" />
        </View>
      ) : isError ? (
        <EmptyState
          icon="cloud-offline-outline"
          title="Could not load bookings"
          description="Please check your internet connection and retry."
          actionLabel="Retry"
          onAction={refetch}
          tone="danger"
        />
      ) : (
        <FlatList
          data={registrations}
          keyExtractor={(item) => item._id}
          contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 4, paddingBottom: 28, flexGrow: 1 }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isFetching && !isLoading}
              onRefresh={() => {
                void refetch();
              }}
              tintColor={COLORS.primary}
              colors={[COLORS.primary]}
            />
          }
          renderItem={({ item }) => (
            <RegisteredSessionCard
              registration={item}
              onReschedule={handleReschedule}
            />
          )}
          ListEmptyComponent={
            <EmptyState
              icon="bookmark-outline"
              title="No bookings yet"
              description="Enroll in an upcoming workshop from the Sessions tab to see it here."
              actionLabel="Browse Sessions"
              onAction={() => router.replace("/(tabs)")}
            />
          }
        />
      )}
    </ScreenContainer>
  );
}
