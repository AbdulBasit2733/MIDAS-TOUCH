import * as Haptics from "expo-haptics";

/** Light selection tick for taps that change state or navigate. Never throws. */
export function tap(): void {
  Haptics.selectionAsync().catch(() => {});
}

/** Success notification pulse for committed actions (coupon applied, saved). */
export function success(): void {
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
    () => {}
  );
}
