import * as Network from "expo-network";
import { useEffect, useState } from "react";

export function useNetworkStatus() {
  const [isConnected, setIsConnected] = useState(true);

  useEffect(() => {
    let active = true;

    Network.getNetworkStateAsync()
      .then((state) => {
        if (active) {
          setIsConnected(Boolean(state.isConnected && state.isInternetReachable !== false));
        }
      })
      .catch(() => {
        // Default to connected if check fails
      });

    const subscription = Network.addNetworkStateListener((state) => {
      if (active) {
        setIsConnected(Boolean(state.isConnected && state.isInternetReachable !== false));
      }
    });

    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  return { isConnected };
}
