import { useVideoPlayer, VideoView } from "expo-video";
import React from "react";
import { View } from "react-native";

import { useTheme } from "@/src/hooks/use-theme";

interface NativeVideoPlayerViewProps {
  videoUrl: string;
  height: number;
}

/** Isolated expo-video player component — zero conditional hooks. */
export function NativeVideoPlayerView({
  videoUrl,
  height,
}: NativeVideoPlayerViewProps) {
  const { colors } = useTheme();
  const player = useVideoPlayer(videoUrl, (instance) => {
    instance.loop = false;
  });

  return (
    <View style={{ width: "100%", height, backgroundColor: colors.mediaBg }}>
      <VideoView
        player={player}
        style={{ width: "100%", height: "100%" }}
        nativeControls
        fullscreenOptions={{ enable: true }}
        allowsPictureInPicture
      />
    </View>
  );
}
