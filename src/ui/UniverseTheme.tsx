import { type ReactNode, useContext } from "react";
import { View, type ViewProps } from "react-native";
import { ModeContext, UniverseContext, universeVars } from "./theme";

type Props = ViewProps & {
  /** Catalog theme id; unknown or missing ids use the default theme. */
  universe?: string | undefined;
  /** Forces a mode (side-by-side previews); defaults to the app mode. */
  mode?: "light" | "dark";
  children: ReactNode;
};

/** Re-applies the color variables on a sub-tree with the universe tokens overridden. */
export function UniverseTheme({ universe, mode, style, children, ...rest }: Props) {
  const appMode = useContext(ModeContext);
  const m = mode ?? appMode;
  return (
    <UniverseContext.Provider value={{ id: universe, mode: m }}>
      <View {...rest} style={[universeVars(universe, m), style]}>
        {children}
      </View>
    </UniverseContext.Provider>
  );
}
