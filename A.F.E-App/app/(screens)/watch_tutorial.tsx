import { router, useLocalSearchParams } from "expo-router";
import React, { useMemo } from "react";
import { ScrollView, Text, useWindowDimensions, View } from "react-native";
import { ScreenContainer } from "@/src/components/layout/ScreenContainer";
import { SectionHeader } from "@/src/components/layout/SectionHeader";
import { AppCard } from "@/src/components/ui/AppCard";
import { EmptyState } from "@/src/components/ui/EmptyState";
import { BREAKPOINTS, RADIUS, SPACING } from "@/src/config/theme";
import { NativeVideoPlayerView } from "@/src/features/tutorials/NativeVideoPlayerView";
import { YouTubePlayerView } from "@/src/features/tutorials/YouTubePlayerView";
import { useTheme } from "@/src/hooks/use-theme";
import { useGetTutorialByIdQuery } from "@/src/store/endpoints/tutorial.api";
import { extractYouTubeId, formatDate } from "@/src/utils/format";

export default function WatchTutorialScreen() {
  const { colors } = useTheme();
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

  const title =
    data?.data?.title ??
    (Array.isArray(params.title) ? params.title[0] : params.title) ??
    "Tutorial";
  const description =
    data?.data?.description ??
    (Array.isArray(params.description)
      ? params.description[0]
      : params.description) ??
    "";
  const videoUrl =
    data?.data?.videoUrl ??
    (Array.isArray(params.videoUrl) ? params.videoUrl[0] : params.videoUrl) ??
    "";
  const createdAt = data?.data?.createdAt;

  const youtubeId = useMemo(() => extractYouTubeId(videoUrl), [videoUrl]);
  const playerWidth = Math.min(width, BREAKPOINTS.maxMedia);
  const playerHeight = Math.round((playerWidth * 9) / 16);

  return (
    <ScreenContainer edges={["top", "bottom"]}>
      <SectionHeader title="Tutorial" onBack={() => router.back()} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: SPACING["3xl"] + 8,
          width: "100%",
          flexGrow: 1,
        }}
      >
        {!videoUrl ? (
          <EmptyState
            icon="videocam-off-outline"
            title="Video unavailable"
            description="This tutorial does not have a valid video URL yet."
            actionLabel="Go Back"
            onAction={() => router.back()}
          />
        ) : (
          /* Full-bleed dark theater band around the 16:9 video player */
          <View
            style={{
              width: "100%",
              backgroundColor: colors.mediaBg,
              alignItems: "center",
            }}
          >
            <View
              style={{
                width: "100%",
                maxWidth: BREAKPOINTS.maxMedia,
                overflow: width > BREAKPOINTS.maxMedia ? "hidden" : "visible",
                borderRadius: width > BREAKPOINTS.maxMedia ? RADIUS.md : 0,
              }}
            >
              {youtubeId ? (
                <YouTubePlayerView videoId={youtubeId} height={playerHeight} />
              ) : (
                <NativeVideoPlayerView
                  videoUrl={videoUrl}
                  height={playerHeight}
                />
              )}
            </View>
          </View>
        )}

        <View
          style={{
            width: "100%",
            maxWidth: BREAKPOINTS.maxMedia,
            alignSelf: "center",
            paddingHorizontal: SPACING.lg,
            paddingTop: SPACING.xl,
            gap: SPACING.lg,
          }}
        >
          <View>
            <Text
              style={{
                fontFamily: "Poppins-Bold",
                fontSize: 20,
                lineHeight: 27,
                letterSpacing: -0.2,
                color: colors.ink,
              }}
            >
              {title}
            </Text>
            {createdAt ? (
              <Text
                style={{
                  marginTop: SPACING.xs,
                  fontFamily: "Poppins-Regular",
                  fontSize: 12,
                  color: colors.inkMuted,
                  fontVariant: ["tabular-nums"],
                }}
              >
                Published {formatDate(createdAt, "MMM d, yyyy")}
              </Text>
            ) : null}
          </View>

          {description ? (
            <AppCard>
              <Text
                style={{
                  marginBottom: 6,
                  fontFamily: "Poppins-SemiBold",
                  fontSize: 14,
                  color: colors.ink,
                }}
              >
                About this lesson
              </Text>
              <Text
                style={{
                  fontFamily: "Poppins-Regular",
                  fontSize: 13.5,
                  lineHeight: 21,
                  color: colors.inkSecondary,
                }}
              >
                {description}
              </Text>
            </AppCard>
          ) : null}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
