import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Animated, Easing, Pressable, Text, View } from "react-native";
import { usePalette } from "./theme";

type HoldButtonProps = {
  label: string;
  /** Read by screen readers; explains that the button must be held. */
  hint: string;
  onComplete: () => void;
  durationMs?: number;
};

/** Parental gate: the action runs only after a continuous press; releasing early cancels it. */
export function HoldButton({ label, hint, onComplete, durationMs = 3000 }: HoldButtonProps) {
  const palette = usePalette();
  const progress = useRef(new Animated.Value(0)).current;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const sync = (enabled: boolean) => setReduceMotion(enabled);
    void AccessibilityInfo.isReduceMotionEnabled().then(sync);
    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", sync);
    return () => sub.remove();
  }, []);

  const start = () => {
    if (reduceMotion) {
      timer.current = setTimeout(onComplete, durationMs);
      return;
    }
    Animated.timing(progress, {
      toValue: 1,
      duration: durationMs,
      easing: Easing.linear,
      useNativeDriver: false,
    }).start(({ finished }) => {
      if (finished) {
        progress.setValue(0);
        onComplete();
      }
    });
  };
  const cancel = () => {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
    progress.stopAnimation();
    progress.setValue(0);
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={hint}
      onPressIn={start}
      onPressOut={cancel}
      // Web, touch: without a handler here the context menu opens and ends the press before it completes.
      onLongPress={() => {}}
      className="border-outline bg-surface-container min-h-12 justify-center overflow-hidden rounded-full border-2 select-none"
    >
      {reduceMotion ? null : (
        <Animated.View
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: 0,
            backgroundColor: palette.primaryContainer,
            width: progress.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] }),
          }}
        />
      )}
      <View className="items-center px-6 py-2">
        <Text className="font-label text-label-lg text-on-surface text-center">{label}</Text>
      </View>
    </Pressable>
  );
}
