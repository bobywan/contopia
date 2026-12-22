import { Pressable, View } from "react-native";
import type { StepState } from "@/domain/builderSteps";

type StepperItem = {
  /** Full text read by screen readers, e.g. "Étape 2 sur 5, Maison, en cours". */
  label: string;
  state: StepState;
  /** Only given to finished steps: upcoming steps are not clickable. */
  onPress?: (() => void) | undefined;
};

type StepperProps = {
  label: string;
  items: readonly StepperItem[];
  /** True when drawn on the universe-colored header instead of a neutral bar. */
  onHeader?: boolean;
};

/** On the universe header every segment is outlined with on-header: fills like success or accent can fall under 3:1 there. */
const fill = (state: StepState, onHeader: boolean) => {
  const edge = onHeader ? "border border-on-header" : "";
  if (state === "done") return `bg-success ${edge}`;
  if (state === "current") return `bg-accent ${edge}`;
  return onHeader ? `bg-on-header/30 ${edge}` : "bg-surface-container-low border border-outline";
};

function Segment({ item, onHeader }: { item: StepperItem; onHeader: boolean }) {
  const bar = <View className={`h-2.5 rounded-full ${fill(item.state, onHeader)}`} />;
  if (item.onPress) {
    return (
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={item.label}
        onPress={item.onPress}
        className="flex-1 py-[19px] active:opacity-70"
      >
        {bar}
      </Pressable>
    );
  }
  return (
    <View
      accessible
      role="img"
      accessibilityLabel={item.label}
      aria-current={item.state === "current" ? "step" : undefined}
      className="flex-1 py-[19px]"
    >
      {bar}
    </View>
  );
}

/** Progress bar of n segments; the padding makes each segment a 48 px tall touch target. */
export function Stepper({ label, items, onHeader = false }: StepperProps) {
  return (
    <View role="navigation" aria-label={label} className="flex-row gap-1">
      {items.map((item) => (
        <Segment key={item.label} item={item} onHeader={onHeader} />
      ))}
    </View>
  );
}
