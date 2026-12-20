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
import { EmptyState } from "@/src/components/ui/EmptyState";
import { SearchBar } from "@/src/components/ui/SearchBar";
import { TutorialCardSkeleton } from "@/src/components/ui/Skeleton";
import { BREAKPOINTS, RADIUS, SPACING } from "@/src/config/theme";
import { TutorialCard } from "@/src/features/tutorials/TutorialCard";
import { useDebounce } from "@/src/hooks/use-debounce";
import { useTheme } from "@/src/hooks/use-theme";
import { tap } from "@/src/utils/haptics";
import { useGetTutorialsQuery } from "@/src/store/endpoints/tutorial.api";
import type { SortOrder } from "@/src/types/common";
import type { Tutorial } from "@/src/types/tutorial";

type GridItem =
  | { kind: "tutorial"; tutorial: Tutorial }
  | { kind: "spacer"; id: string };

export default function TutorialsScreen() {
  const { colors } = useTheme();
  const { width: windowWidth } = useWindowDimensions();

  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");
  const debouncedSearch = useDebounce(search, 350);

  const isCompactPhone = windowWidth < BREAKPOINTS.compact;
  const sidePad = isCompactPhone ? SPACING.md : SPACING.lg;
  const halfGap = isCompactPhone ? 5 : 6;
  const numColumns =
    windowWidth >= BREAKPOINTS.desktop
      ? 4
      : windowWidth >= BREAKPOINTS.tablet
        ? 3
        : 2;

  const queryParams = useMemo(
    () => ({
      page: 1,
      limit: 30,
      search: debouncedSearch || undefined,
      sortBy: "createdAt" as const,
      sortOrder,
    }),
    [debouncedSearch, sortOrder]
  );

  const { data, isLoading, isFetching, isError, refetch } =
    useGetTutorialsQuery(queryParams);
  const tutorials = useMemo(() => data?.data ?? [], [data]);

  // Pad last row with invisible flex:1 spacers so every row holds exact numColumns slots.
  const gridItems = useMemo<GridItem[]>(() => {
    if (tutorials.length === 0) return [];
    const items: GridItem[] = tutorials.map((tutorial) => ({
      kind: "tutorial",
      tutorial,
    }));
    const remainder = items.length % numColumns;
    if (remainder !== 0) {
      const missing = numColumns - remainder;
      for (let i = 0; i < missing; i += 1) {
        items.push({ kind: "spacer", id: `spacer-${i}` });
      }
    }
    return items;
  }, [tutorials, numColumns]);

  const handleOpenTutorial = useCallback((tutorial: Tutorial) => {
    router.push({
      pathname: "/(screens)/watch_tutorial",
      params: {
        id: tutorial._id,
        title: tutorial.title,
        description: tutorial.description,
        videoUrl: tutorial.videoUrl,
        thumbnailUrl: tutorial.thumbnailUrl,
      },
    });
  }, []);

  const toggleSort = useCallback(() => {
    tap();
    setSortOrder((prev) => (prev === "desc" ? "asc" : "desc"));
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
                Tutorials
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Toggle sort order"
              onPress={toggleSort}
              android_ripple={{ color: colors.ripple, borderless: false }}
              style={{
                flexShrink: 0,
                height: 40,
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                paddingHorizontal: 14,
                borderRadius: RADIUS.md,
                borderWidth: 1,
                borderColor: colors.border,
                backgroundColor: colors.surface,
              }}
            >
              <Ionicons
                name="swap-vertical-outline"
                size={16}
                color={colors.primary}
              />
              <Text
                style={{
                  fontFamily: "Poppins-Medium",
                  fontSize: 12,
                  color: colors.inkSecondary,
                  includeFontPadding: false,
                }}
              >
                {sortOrder === "desc" ? "Newest" : "Oldest"}
              </Text>
            </Pressable>
          </View>

          <SearchBar
            value={search}
            onChangeText={setSearch}
            placeholder="Search tutorials..."
            accessibilityLabel="Search tutorials"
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
                    <TutorialCardSkeleton />
                  </View>
                ))}
              </View>
            ))}
          </View>
        ) : isError ? (
          <EmptyState
            icon="cloud-offline-outline"
            title="Could not load tutorials"
            description="Check your connection and try again."
            actionLabel="Retry"
            onAction={() => {
              void refetch();
            }}
            tone="danger"
          />
        ) : (
          <FlatList
            key={`tutorials-${numColumns}col`}
            data={gridItems}
            numColumns={numColumns}
            keyExtractor={(item) =>
              item.kind === "tutorial" ? item.tutorial._id : item.id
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
                onRefresh={() => {
                  void refetch();
                }}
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
                {item.kind === "tutorial" ? (
                  <TutorialCard
                    tutorial={item.tutorial}
                    compact={isCompactPhone}
                    onPress={handleOpenTutorial}
                  />
                ) : null}
              </View>
            )}
            ListEmptyComponent={
              <EmptyState
                icon="play-circle-outline"
                title="No tutorials available"
                description={
                  debouncedSearch
                    ? "No tutorials matched your search."
                    : "Video tutorials will appear here once published."
                }
                actionLabel={debouncedSearch ? "Clear search" : undefined}
                onAction={debouncedSearch ? () => setSearch("") : undefined}
              />
            }
          />
        )}
      </View>
    </ScreenContainer>
  );
}
