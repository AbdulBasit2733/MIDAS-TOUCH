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
import { Skeleton } from "@/src/components/ui/Skeleton";
import { COLORS } from "@/src/config/theme";
import { TutorialCard } from "@/src/features/tutorials/TutorialCard";
import { useDebounce } from "@/src/hooks/use-debounce";
import { useGetTutorialsQuery } from "@/src/store/endpoints/tutorial.api";
import type { SortOrder } from "@/src/types/common";
import type { Tutorial } from "@/src/types/tutorial";

export default function TutorialsScreen() {
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");
  const debouncedSearch = useDebounce(search, 350);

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
    setSortOrder((prev) => (prev === "desc" ? "asc" : "desc"));
  }, []);

  return (
    <ScreenContainer>
      <View className="px-5 pt-4 pb-3">
        <View className="flex-row items-center justify-between">
          <View className="flex-1 pr-3">
            <Text className="font-poppins-bold text-2xl text-ink tracking-tight">
              Tutorials
            </Text>
            <Text className="font-poppins-regular text-xs text-ink-muted">
              On-demand financial lessons
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Toggle sort order"
            onPress={toggleSort}
            className="h-10 flex-row items-center gap-1.5 rounded-xl border border-border bg-surface px-3"
          >
            <Ionicons name="swap-vertical-outline" size={16} color={COLORS.primary} />
            <Text className="font-poppins-medium text-xs text-ink-secondary">
              {sortOrder === "desc" ? "Newest" : "Oldest"}
            </Text>
          </Pressable>
        </View>

        <View className="mt-3.5 flex-row items-center rounded-xl border border-border bg-surface px-3.5 min-h-[46px]">
          <Ionicons name="search-outline" size={18} color={COLORS.inkMuted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search tutorials..."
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
        <View className="flex-row flex-wrap gap-3 px-5 pt-2">
          {[1, 2, 3, 4].map((key) => (
            <View key={key} className="w-[48%]">
              <Skeleton className="h-44 w-full rounded-2xl" />
            </View>
          ))}
        </View>
      ) : isError ? (
        <EmptyState
          icon="cloud-offline-outline"
          title="Could not load tutorials"
          description="Check your connection and try again."
          actionLabel="Retry"
          onAction={refetch}
          tone="danger"
        />
      ) : (
        <FlatList
          data={tutorials}
          numColumns={2}
          keyExtractor={(item) => item._id}
          columnWrapperStyle={{ gap: 12, marginBottom: 12 }}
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
            <TutorialCard tutorial={item} onPress={handleOpenTutorial} />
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
    </ScreenContainer>
  );
}
