import { useContext, useState } from "react";
import { View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { UniverseContext, usePalette } from "./theme";
import { universeMotif } from "./universeMotifs";

/**
 * Decoration of the surrounding `UniverseTheme`. Give it a box of its own, sized by `className`: it must
 * never lie behind text or a control.
 */
export function UniverseMotif({ className }: { className: string }) {
  const id = useContext(UniverseContext)?.id;
  const { primary } = usePalette();
  return (
    <View aria-hidden className={`pointer-events-none opacity-10 ${className}`}>
      <Svg width="100%" height="100%" viewBox="0 0 120 120" fill="none">
        <Path
          d={universeMotif(id)}
          stroke={primary}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    </View>
  );
}

const FILLER_MOTIF = 96;

/** Fills the height a screen leaves empty. The motif is out of flow: in flow, it would hold the space open and never go away. */
export function UniverseMotifFiller({ className = "" }: { className?: string }) {
  const [fits, setFits] = useState(false);
  return (
    <View
      className={`flex-1 ${className}`}
      onLayout={(e) => setFits(e.nativeEvent.layout.height >= FILLER_MOTIF)}
    >
      {fits ? <UniverseMotif className="absolute right-0 bottom-0 h-24 w-24" /> : null}
    </View>
  );
}
