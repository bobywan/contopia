import { Fragment } from "react";
import { Text, View } from "react-native";
import { fr } from "@/i18n/fr";

/** Numbered steps on the universe header, exposed as a single progress bar. */
export function StepProgress({ position, total }: { position: number; total: number }) {
  // Ten circles (the largest age profile) only fit a 390 px screen in the small size.
  const compact = total > 7;
  const size = compact ? "h-7 w-7" : "h-9 w-9";
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      aria-label={fr.play.progress}
      aria-valuemin={1}
      aria-valuemax={total}
      aria-valuenow={position}
      className="flex-row items-center"
    >
      {Array.from({ length: total }, (_, i) => i + 1).map((n) => (
        <Fragment key={n}>
          {n > 1 ? (
            <View
              className={`${compact ? "" : "mx-0.5"} h-1.5 flex-1 rounded-full ${n <= position ? "bg-accent" : "bg-on-header/30"}`}
            />
          ) : null}
          {/* Outlined with on-header: success and accent fills can fall under 3:1 on a universe header. */}
          <View
            className={`${size} items-center justify-center rounded-full border-2 ${
              n < position
                ? "border-on-header bg-success"
                : n === position
                  ? "border-on-header bg-accent"
                  : "border-on-header/60"
            }`}
          >
            <Text
              className={`font-label text-label-md ${
                n < position
                  ? "text-on-success"
                  : n === position
                    ? "text-on-accent"
                    : "text-on-header"
              }`}
            >
              {n}
            </Text>
          </View>
        </Fragment>
      ))}
    </View>
  );
}
