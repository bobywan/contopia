import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { usePalette } from "./theme";

type PictogramName = keyof typeof MaterialCommunityIcons.glyphMap;

export function isPictogram(name: string): name is PictogramName {
  return Object.hasOwn(MaterialCommunityIcons.glyphMap, name);
}

type PictogramProps = {
  name: string | null;
  size?: number;
  color?: string;
};

/** Decorative: the surrounding control always carries the accessible label. */
export function Pictogram({ name, size = 28, color }: PictogramProps) {
  const palette = usePalette();
  return (
    <MaterialCommunityIcons
      name={name && isPictogram(name) ? name : "map-marker-question-outline"}
      size={size}
      color={color ?? palette.primary}
      aria-hidden
    />
  );
}
