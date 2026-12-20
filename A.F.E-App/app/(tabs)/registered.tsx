import { router } from "expo-router";
import React, { useCallback, useMemo, useState } from "react";
import { FlatList, RefreshControl, Text, View } from "react-native";
import { ScreenContainer } from "@/src/components/layout/ScreenContainer";
import { ChipGroup, type ChipOption } from "@/src/components/ui/ChipGroup";
import { EmptyState } from "@/src/components/ui/EmptyState";
import { Skeleton } from "@/src/components/ui/Skeleton";
import { BREAKPOINTS, RADIUS, SPACING } from "@/src/config/theme";
import { RegisteredSessionCard } from "@/src/features/sessions/RegisteredSessionCard";
import { useTheme } from "@/src/hooks/use-theme";
import { useGetRegisteredSessionsQuery } from "@/src/store/endpoints/session.api";
import type { PaymentStatus } from "@/src/types/session";

type StatusFilter = "ALL" | PaymentStatus;

const STATUS_OPTIONS: readonly ChipOption<StatusFilter>[] = [
  { label: "All", value: "ALL" },
  { label: "Paid", value: "Paid" },
  { label: "Pending", value: "Pending" },
  { label: "Failed", value: "Failed" },
];

export default function RegisteredSessionsScreen() {
  const { colors } = useTheme();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const { data, isLoading, isFetching, isError, refetch } =
    useGetRegisteredSessionsQuery();

  const registrations = useMemo(() => data?.data ?? [], [data]);
  const filteredRegistrations = useMemo(() => {
    if (statusFilter === "ALL") return registrations;
    return registrations.filter((item) => item.paymentStatus === statusFilter);
  }, [registrations, statusFilter]);

  const handleReschedule = useCallback((sessionId: string) => {
    router.push({ pathname: "/(screens)/form", params: { id: sessionId } });
  }, []);

  return (
    <ScreenContainer edges={[]}>
      <View
        style={{
          flex: 1,
          width: "100%",
          maxWidth: BREAKPOINTS.maxForm + 40,
          alignSelf: "center",
        }}
      >
        <View
          style={{
            paddingHorizontal: SPACING.lg,
            paddingTop: SPACING.lg,
            paddingBottom: SPACING.md,
            gap: SPACING.md,
          }}
        >
          <View>
            <Text
              style={{
                fontFamily: "Poppins-Bold",
                fontSize: 22,
                lineHeight: 28,
                letterSpacing: -0.3,
                color: colors.ink,
                includeFontPadding: false,
              }}
            >
              My Bookings
            </Text>
            <Text
              style={{
                marginTop: 2,
                fontFamily: "Poppins-Regular",
                fontSize: 12,
                color: colors.inkMuted,
                fontVariant: ["tabular-nums"],
                includeFontPadding: false,
              }}
            >
              {registrations.length === 1
                ? "1 registered workshop"
                : `${registrations.length} registered workshops`}
            </Text>
          </View>

          {registrations.length > 0 ? (
            <ChipGroup
              options={STATUS_OPTIONS}
              value={statusFilter}
              onChange={setStatusFilter}
              scrollable
              compact
            />
          ) : null}
        </View>

        {isLoading ? (
          <View
            style={{
              gap: SPACING.md,
              paddingHorizontal: SPACING.lg,
              paddingTop: SPACING.xs,
            }}
          >
            <Skeleton
              style={{ height: 152, width: "100%", borderRadius: RADIUS.lg }}
            />
            <Skeleton
              style={{ height: 152, width: "100%", borderRadius: RADIUS.lg }}
            />
          </View>
        ) : isError ? (
          <EmptyState
            icon="cloud-offline-outline"
            title="Could not load bookings"
            description="Please check your internet connection and retry."
            actionLabel="Retry"
            onAction={() => {
              void refetch();
            }}
            tone="danger"
          />
        ) : (
          <FlatList
            data={filteredRegistrations}
            keyExtractor={(item) => item._id}
            contentContainerStyle={{
              paddingHorizontal: SPACING.lg,
              paddingTop: SPACING.xs,
              paddingBottom: SPACING["2xl"],
              flexGrow: 1,
            }}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={isFetching && !isLoading}
                onRefresh={() => {
                  void refetch();
                }}
                tintColor={colors.primary}
                colors={[colors.primary]}
              />
            }
            renderItem={({ item }) => (
              <RegisteredSessionCard
                registration={item}
                onReschedule={handleReschedule}
              />
            )}
            ListEmptyComponent={
              registrations.length > 0 && statusFilter !== "ALL" ? (
                <EmptyState
                  icon="filter-outline"
                  title={`No ${statusFilter.toLowerCase()} bookings`}
                  description="Switch back to All to view every registered workshop."
                  actionLabel="Show all"
                  onAction={() => setStatusFilter("ALL")}
                />
              ) : (
                <EmptyState
                  icon="bookmark-outline"
                  title="No bookings yet"
                  description="Enroll in an upcoming workshop from the Sessions tab to see it here."
                  actionLabel="Browse Sessions"
                  onAction={() => router.replace("/(tabs)")}
                />
              )
            }
          />
        )}
      </View>
    </ScreenContainer>
  );
}
