import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useCallback, useMemo, useState } from "react";
import {
  FlatList,
  Pressable,
  RefreshControl,
  Text,
  TextInput,
  View,
} from "react-native";
import { ScreenContainer } from "@/src/components/layout/ScreenContainer";
import { EmptyState } from "@/src/components/ui/EmptyState";
import { SessionCardSkeleton } from "@/src/components/ui/Skeleton";
import { COLORS } from "@/src/config/theme";
import { SessionCard } from "@/src/features/sessions/SessionCard";
import { SessionFilterSheet } from "@/src/features/sessions/SessionFilterSheet";
import { useDebounce } from "@/src/hooks/use-debounce";
import { useAppSelector } from "@/src/hooks/use-redux";
import {
  useGetRegisteredSessionsQuery,
  useGetSessionsQuery,
} from "@/src/store/endpoints/session.api";
import type { Session, SessionMode, SessionType } from "@/src/types/session";
import { extractSessionId } from "@/src/utils/format";

export default function SessionsScreen() {
  const { user } = useAppSelector((state) => state.auth);
  const [search, setSearch] = useState("");
  const [sessionType, setSessionType] = useState<"ALL" | SessionType>("ALL");
  const [mode, setMode] = useState<"ALL" | SessionMode>("ALL");
  const [filterOpen, setFilterOpen] = useState(false);

  const debouncedSearch = useDebounce(search, 350);

  const queryParams = useMemo(
    () => ({
      page: 1,
      limit: 30,
      search: debouncedSearch || undefined,
      sessionType: sessionType === "ALL" ? undefined : sessionType,
      mode: mode === "ALL" ? undefined : mode,
    }),
    [debouncedSearch, sessionType, mode]
  );

  const {
    data: sessionsRes,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetSessionsQuery(queryParams);
  const { data: registeredRes, refetch: refetchRegistered } =
    useGetRegisteredSessionsQuery();

  const sessions = useMemo(() => sessionsRes?.data ?? [], [sessionsRes]);

  const registeredIds = useMemo(() => {
    const list = registeredRes?.data ?? [];
    return new Set(list.map(extractSessionId).filter(Boolean));
  }, [registeredRes]);

  const activeFilterCount =
    (sessionType !== "ALL" ? 1 : 0) + (mode !== "ALL" ? 1 : 0);

  const handleOpenSession = useCallback((session: Session) => {
    router.push({ pathname: "/(screens)/form", params: { id: session._id } });
  }, []);

  const handleRefresh = useCallback(() => {
    refetch();
    refetchRegistered();
  }, [refetch, refetchRegistered]);

  const handleResetFilters = useCallback(() => {
    setSessionType("ALL");
    setMode("ALL");
    setSearch("");
  }, []);

  return (
    <ScreenContainer>
      <View className="px-5 pt-4 pb-3">
        <View className="flex-row items-center justify-between">
          <View className="flex-1 pr-3">
            <Text className="font-poppins-bold text-2xl text-ink tracking-tight">
              Sessions
            </Text>
            <Text className="font-poppins-regular text-xs text-ink-muted">
              {user?.firstname
                ? `Welcome back, ${user.firstname}`
                : "Upcoming financial workshops"}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Filter sessions"
            onPress={() => setFilterOpen(true)}
            className={`relative h-11 flex-row items-center gap-1.5 rounded-xl border px-3.5 ${
              activeFilterCount > 0
                ? "border-primary bg-primary-soft"
                : "border-border bg-surface"
            }`}
          >
            <Ionicons
              name="options-outline"
              size={18}
              color={activeFilterCount > 0 ? COLORS.primary : COLORS.inkSecondary}
            />
            <Text
              className={`font-poppins-medium text-xs ${
                activeFilterCount > 0 ? "text-primary" : "text-ink-secondary"
              }`}
            >
              Filter{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
            </Text>
          </Pressable>
        </View>

        <View className="mt-3.5 flex-row items-center rounded-xl border border-border bg-surface px-3.5 min-h-[46px]">
          <Ionicons name="search-outline" size={18} color={COLORS.inkMuted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search workshops & masterclasses..."
            placeholderTextColor={COLORS.inkSubtle}
            selectionColor={COLORS.primary}
            returnKeyType="search"
            className="ml-2.5 flex-1 font-poppins-regular text-sm text-ink"
          />
          {search.length > 0 ? (
            <Pressable
              accessibilityLabel="Clear search"
              onPress={() => setSearch("")}
              hitSlop={8}
            >
              <Ionicons name="close-circle" size={18} color={COLORS.inkSubtle} />
            </Pressable>
          ) : null}
        </View>
      </View>

      {isLoading ? (
        <View className="px-5 pt-2">
          <SessionCardSkeleton />
          <SessionCardSkeleton />
        </View>
      ) : isError ? (
        <EmptyState
          icon="cloud-offline-outline"
          title="Could not load sessions"
          description="Check your internet connection and verify the server is reachable."
          actionLabel="Retry"
          onAction={handleRefresh}
          tone="danger"
        />
      ) : (
        <FlatList
          data={sessions}
          keyExtractor={(item) => item._id}
          contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 4, paddingBottom: 28, flexGrow: 1 }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isFetching && !isLoading}
              onRefresh={handleRefresh}
              tintColor={COLORS.primary}
              colors={[COLORS.primary]}
            />
          }
          renderItem={({ item }) => (
            <SessionCard
              session={item}
              isRegistered={registeredIds.has(item._id)}
              onPress={handleOpenSession}
            />
          )}
          ListEmptyComponent={
            <EmptyState
              icon="calendar-outline"
              title="No sessions found"
              description={
                debouncedSearch || activeFilterCount > 0
                  ? "No workshops match your current search or filter."
                  : "New workshops will appear here once published."
              }
              actionLabel={
                debouncedSearch || activeFilterCount > 0 ? "Clear filters" : undefined
              }
              onAction={
                debouncedSearch || activeFilterCount > 0
                  ? handleResetFilters
                  : undefined
              }
            />
          }
        />
      )}

      <SessionFilterSheet
        visible={filterOpen}
        sessionType={sessionType}
        mode={mode}
        onChangeType={setSessionType}
        onChangeMode={setMode}
        onReset={() => {
          handleResetFilters();
          setFilterOpen(false);
        }}
        onClose={() => setFilterOpen(false)}
      />
    </ScreenContainer>
  );
}
