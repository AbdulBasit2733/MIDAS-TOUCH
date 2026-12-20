import React, { useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { useTheme } from "@/src/hooks/use-theme";

interface YouTubePlayerViewProps {
  videoId: string;
  height: number;
}

/** Web YouTube embed — avoids pulling react-native-web-webview into Metro web builds. */
export function YouTubePlayerView({ videoId, height }: YouTubePlayerViewProps) {
  const { colors } = useTheme();
  const [ready, setReady] = useState(false);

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
      <iframe
        title={`YouTube video ${videoId}`}
        src={`https://www.youtube.com/embed/${encodeURIComponent(videoId)}?playsinline=1&rel=0`}
        style={{ width: "100%", height: "100%", border: 0 }}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        onLoad={() => setReady(true)}
      />
    </View>
  );
}
