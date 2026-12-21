import type { ReactNode } from "react";
import { useColorScheme, View, type ViewProps } from "react-native";
import { UniverseContext, universeVars } from "./theme";

type Props = ViewProps & {
  /** Catalog theme id; unknown or missing ids use the default theme. */
  universe?: string | undefined;
  /** Forces a mode (side-by-side previews); defaults to the system mode. */
  mode?: "light" | "dark";
  children: ReactNode;
};

/** Re-applies the color variables on a sub-tree with the universe tokens overridden. */
export function UniverseTheme({ universe, mode, style, children, ...rest }: Props) {
  const system = useColorScheme() === "dark" ? "dark" : "light";
  const m = mode ?? system;
  return (
    <UniverseContext.Provider value={{ id: universe, mode: m }}>
      <View {...rest} style={[universeVars(universe, m), style]}>
        {children}
      </View>
    </UniverseContext.Provider>
  );
}
