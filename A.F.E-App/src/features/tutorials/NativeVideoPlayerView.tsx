import { useVideoPlayer, VideoView } from "expo-video";
import React from "react";
import { View } from "react-native";

interface NativeVideoPlayerViewProps {
  videoUrl: string;
  height: number;
}

/** Isolated expo-video player component — zero conditional hooks. */
export function NativeVideoPlayerView({
  videoUrl,
  height,
}: NativeVideoPlayerViewProps) {
  const player = useVideoPlayer(videoUrl, (instance) => {
    instance.loop = false;
  });

  return (
    <View style={{ width: "100%", height, backgroundColor: "#0F172A" }}>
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
