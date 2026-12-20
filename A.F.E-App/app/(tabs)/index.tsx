import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useCallback, useMemo, useState } from "react";
import {
  FlatList,
  Pressable,
  RefreshControl,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { ScreenContainer } from "@/src/components/layout/ScreenContainer";
import { ChipGroup, type ChipOption } from "@/src/components/ui/ChipGroup";
import { EmptyState } from "@/src/components/ui/EmptyState";
import { SearchBar } from "@/src/components/ui/SearchBar";
import { SessionCardSkeleton } from "@/src/components/ui/Skeleton";
import { BREAKPOINTS, RADIUS, SPACING } from "@/src/config/theme";
import { SessionCard } from "@/src/features/sessions/SessionCard";
import { SessionFilterSheet } from "@/src/features/sessions/SessionFilterSheet";
import { useDebounce } from "@/src/hooks/use-debounce";
import { useTheme } from "@/src/hooks/use-theme";
import { tap } from "@/src/utils/haptics";
import {
  useGetRegisteredSessionsQuery,
  useGetSessionsQuery,
} from "@/src/store/endpoints/session.api";
import type { Session, SessionMode, SessionType } from "@/src/types/session";
import { extractSessionId } from "@/src/utils/format";

type QuickFilter = "ALL" | "Online" | "Offline" | "NORMAL" | "DDFPL";

const QUICK_FILTER_OPTIONS: readonly ChipOption<QuickFilter>[] = [
  { label: "All", value: "ALL" },
  { label: "Online", value: "Online" },
  { label: "Offline", value: "Offline" },
  { label: "Standard", value: "NORMAL" },
  { label: "DDFPL", value: "DDFPL" },
];

type GridItem =
  | { kind: "session"; session: Session }
  | { kind: "spacer"; id: string };

export default function SessionsScreen() {
  const { colors } = useTheme();
  const { width: windowWidth } = useWindowDimensions();

  const [search, setSearch] = useState("");
  const [sessionType, setSessionType] = useState<"ALL" | SessionType>("ALL");
  const [mode, setMode] = useState<"ALL" | SessionMode>("ALL");
  const [filterOpen, setFilterOpen] = useState(false);

  const isCompactPhone = windowWidth < BREAKPOINTS.compact;
  const sidePad = isCompactPhone ? SPACING.md : SPACING.lg;
  const halfGap = isCompactPhone ? 5 : 6; // 10dp or 12dp gutter
  const numColumns =
    windowWidth >= BREAKPOINTS.desktop
      ? 4
      : windowWidth >= BREAKPOINTS.tablet
        ? 3
        : 2;

  const debouncedSearch = useDebounce(search, 350);

  const quickFilterValue: QuickFilter = useMemo(() => {
    if (mode === "Online" && sessionType === "ALL") return "Online";
    if (mode === "Offline" && sessionType === "ALL") return "Offline";
    if (sessionType === "NORMAL" && mode === "ALL") return "NORMAL";
    if (sessionType === "DDFPL" && mode === "ALL") return "DDFPL";
    return "ALL";
  }, [mode, sessionType]);

  const handleQuickFilter = useCallback((next: QuickFilter) => {
    if (next === "ALL") {
      setSessionType("ALL");
      setMode("ALL");
    } else if (next === "Online" || next === "Offline") {
      setMode(next);
      setSessionType("ALL");
    } else {
      setSessionType(next);
      setMode("ALL");
    }
  }, []);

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

  // Pad last row with invisible flex:1 spacers so every row holds exact numColumns slots.
  const gridItems = useMemo<GridItem[]>(() => {
    if (sessions.length === 0) return [];
    const items: GridItem[] = sessions.map((session) => ({
      kind: "session",
      session,
    }));
    const remainder = items.length % numColumns;
    if (remainder !== 0) {
      const missing = numColumns - remainder;
      for (let i = 0; i < missing; i += 1) {
        items.push({ kind: "spacer", id: `spacer-${i}` });
      }
    }
    return items;
  }, [sessions, numColumns]);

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
    void refetch();
    void refetchRegistered();
  }, [refetch, refetchRegistered]);

  const handleResetFilters = useCallback(() => {
    setSessionType("ALL");
    setMode("ALL");
    setSearch("");
  }, []);

  return (
    <ScreenContainer edges={[]}>
      <View
        style={{
          flex: 1,
          width: "100%",
          maxWidth: BREAKPOINTS.maxContent,
          alignSelf: "center",
          overflow: "hidden",
        }}
      >
        <View
          style={{
            paddingHorizontal: sidePad,
            paddingTop: SPACING.lg,
            paddingBottom: SPACING.md,
            gap: SPACING.md,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              gap: SPACING.md,
            }}
          >
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text
                style={{
                  fontFamily: "Poppins-Bold",
                  fontSize: 22,
                  lineHeight: 28,
                  letterSpacing: -0.3,
                  color: colors.ink,
                  includeFontPadding: false,
                }}
                numberOfLines={1}
              >
                Sessions
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                activeFilterCount > 0
                  ? `Filter sessions, ${activeFilterCount} active`
                  : "Filter sessions"
              }
              onPress={() => {
                tap();
                setFilterOpen(true);
              }}
              android_ripple={{ color: colors.ripple, borderless: false }}
              style={{
                flexShrink: 0,
                height: 40,
                width: 40,
                alignItems: "center",
                justifyContent: "center",
                borderRadius: RADIUS.md,
                borderWidth: 1,
                borderColor:
                  activeFilterCount > 0 ? colors.primary : colors.border,
                backgroundColor:
                  activeFilterCount > 0 ? colors.primarySoft : colors.surface,
              }}
            >
              <Ionicons
                name="options-outline"
                size={19}
                color={
                  activeFilterCount > 0 ? colors.primary : colors.inkSecondary
                }
              />
              {activeFilterCount > 0 ? (
                <View
                  style={{
                    position: "absolute",
                    top: -5,
                    right: -5,
                    minWidth: 18,
                    height: 18,
                    paddingHorizontal: 4,
                    borderRadius: RADIUS.full,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: colors.primary,
                  }}
                >
                  <Text
                    style={{
                      fontFamily: "Poppins-SemiBold",
                      fontSize: 10,
                      color: colors.onPrimary,
                      includeFontPadding: false,
                    }}
                  >
                    {activeFilterCount}
                  </Text>
                </View>
              ) : null}
            </Pressable>
          </View>

          <SearchBar
            value={search}
            onChangeText={setSearch}
            placeholder="Search workshops & masterclasses..."
            accessibilityLabel="Search sessions"
          />

          <ChipGroup
            options={QUICK_FILTER_OPTIONS}
            value={quickFilterValue}
            onChange={handleQuickFilter}
            scrollable
            compact
          />
        </View>

        {isLoading ? (
          <View
            style={{
              paddingHorizontal: sidePad - halfGap,
              paddingTop: SPACING.xs,
              gap: halfGap * 2,
            }}
          >
            {[0, 1].map((row) => (
              <View key={row} style={{ flexDirection: "row" }}>
                {Array.from({ length: numColumns }).map((_, col) => (
                  <View
                    key={col}
                    style={{ flex: 1, minWidth: 0, paddingHorizontal: halfGap }}
                  >
                    <SessionCardSkeleton />
                  </View>
                ))}
              </View>
            ))}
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
            key={`sessions-${numColumns}col`}
            data={gridItems}
            numColumns={numColumns}
            keyExtractor={(item) =>
              item.kind === "session" ? item.session._id : item.id
            }
            style={{ flex: 1, width: "100%" }}
            contentContainerStyle={{
              paddingHorizontal: sidePad - halfGap,
              paddingTop: SPACING.xs,
              paddingBottom: SPACING["2xl"],
              flexGrow: 1,
            }}
            columnWrapperStyle={{
              marginBottom: halfGap * 2,
              width: "100%",
            }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={isFetching && !isLoading}
                onRefresh={handleRefresh}
                tintColor={colors.primary}
                colors={[colors.primary]}
              />
            }
            renderItem={({ item }) => (
              <View
                style={{
                  flex: 1,
                  minWidth: 0,
                  paddingHorizontal: halfGap,
                }}
              >
                {item.kind === "session" ? (
                  <SessionCard
                    session={item.session}
                    compact={isCompactPhone}
                    isRegistered={registeredIds.has(item.session._id)}
                    onPress={handleOpenSession}
                  />
                ) : null}
              </View>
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
                  debouncedSearch || activeFilterCount > 0
                    ? "Clear filters"
                    : undefined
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
      </View>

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
