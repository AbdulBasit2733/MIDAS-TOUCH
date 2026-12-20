import React, { useCallback, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import YoutubePlayer from "react-native-youtube-iframe";
import { useTheme } from "@/src/hooks/use-theme";

interface YouTubePlayerViewProps {
  videoId: string;
  height: number;
}

/** Isolated YouTube player component — zero conditional hooks. */
export function YouTubePlayerView({ videoId, height }: YouTubePlayerViewProps) {
  const { colors } = useTheme();
  const [ready, setReady] = useState(false);

  const onReady = useCallback(() => {
    setReady(true);
  }, []);

  return (
    <View style={{ width: "100%", height, backgroundColor: colors.mediaBg }}>
      {!ready ? (
        <View
          style={{
            position: "absolute",
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
            zIndex: 10,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: colors.mediaBg,
          }}
        >
          <ActivityIndicator size="large" color={colors.primaryLight} />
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
