import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { palette } from "./palette";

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
export function Pictogram({ name, size = 28, color = palette.night }: PictogramProps) {
  return (
    <MaterialCommunityIcons
      name={name && isPictogram(name) ? name : "map-marker-question-outline"}
      size={size}
      color={color}
      aria-hidden
    />
  );
}
