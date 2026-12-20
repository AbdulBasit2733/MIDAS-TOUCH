import React, { useCallback, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import YoutubePlayer from "react-native-youtube-iframe";
import { COLORS } from "@/src/config/theme";

interface YouTubePlayerViewProps {
  videoId: string;
  height: number;
}

/** Isolated YouTube player component — zero conditional hooks. */
export function YouTubePlayerView({ videoId, height }: YouTubePlayerViewProps) {
  const [ready, setReady] = useState(false);

  const onReady = useCallback(() => {
    setReady(true);
  }, []);

  return (
    <View style={{ width: "100%", height, backgroundColor: "#0F172A" }}>
      {!ready ? (
        <View className="absolute inset-0 z-10 items-center justify-center bg-slate-950">
          <ActivityIndicator size="large" color={COLORS.primaryLight} />
        </View>
      ) : null}
      <YoutubePlayer
        height={height}
        videoId={videoId}
        onReady={onReady}
        webViewProps={{ allowsInlineMediaPlayback: true }}
      />
    </View>
  );
}
