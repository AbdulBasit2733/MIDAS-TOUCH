import { router, useLocalSearchParams } from "expo-router";
import React, { useMemo } from "react";
import { ScrollView, Text, useWindowDimensions, View } from "react-native";
import { ScreenContainer } from "@/src/components/layout/ScreenContainer";
import { SectionHeader } from "@/src/components/layout/SectionHeader";
import { AppCard } from "@/src/components/ui/AppCard";
import { EmptyState } from "@/src/components/ui/EmptyState";
import { NativeVideoPlayerView } from "@/src/features/tutorials/NativeVideoPlayerView";
import { YouTubePlayerView } from "@/src/features/tutorials/YouTubePlayerView";
import { useGetTutorialByIdQuery } from "@/src/store/endpoints/tutorial.api";
import { extractYouTubeId, formatDate } from "@/src/utils/format";

export default function WatchTutorialScreen() {
  const { width } = useWindowDimensions();
  const params = useLocalSearchParams<{
    id?: string;
    title?: string;
    description?: string;
    videoUrl?: string;
  }>();

  const tutorialId = Array.isArray(params.id) ? params.id[0] : params.id;
  const { data } = useGetTutorialByIdQuery(tutorialId ?? "", {
    skip: !tutorialId,
  });

  const title = data?.data?.title ?? (Array.isArray(params.title) ? params.title[0] : params.title) ?? "Tutorial";
  const description =
    data?.data?.description ??
    (Array.isArray(params.description) ? params.description[0] : params.description) ??
    "";
  const videoUrl =
    data?.data?.videoUrl ??
    (Array.isArray(params.videoUrl) ? params.videoUrl[0] : params.videoUrl) ??
    "";
  const createdAt = data?.data?.createdAt;

  const youtubeId = useMemo(() => extractYouTubeId(videoUrl), [videoUrl]);
  const playerHeight = Math.round((width * 9) / 16);

  return (
    <ScreenContainer>
      <SectionHeader title="Tutorial" onBack={() => router.back()} />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        {!videoUrl ? (
          <EmptyState
            icon="videocam-off-outline"
            title="Video unavailable"
            description="This tutorial does not have a valid video URL yet."
            actionLabel="Go Back"
            onAction={() => router.back()}
          />
        ) : youtubeId ? (
          <YouTubePlayerView videoId={youtubeId} height={playerHeight} />
        ) : (
          <NativeVideoPlayerView videoUrl={videoUrl} height={playerHeight} />
        )}

        <View className="px-5 pt-5 gap-4">
          <View>
            <Text className="font-poppins-bold text-xl text-ink leading-snug">
              {title}
            </Text>
            {createdAt ? (
              <Text className="mt-1 font-poppins-regular text-xs text-ink-muted">
                Published {formatDate(createdAt, "MMM d, yyyy")}
              </Text>
            ) : null}
          </View>

          {description ? (
            <AppCard>
              <Text className="font-poppins-bold text-sm text-ink mb-1.5">
                About this lesson
              </Text>
              <Text className="font-poppins-regular text-sm text-ink-secondary leading-6">
                {description}
              </Text>
            </AppCard>
          ) : null}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
