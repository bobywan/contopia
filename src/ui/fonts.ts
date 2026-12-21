// Per-weight entry points: the package index would bundle every weight and italic.
import { Fredoka_600SemiBold } from "@expo-google-fonts/fredoka/600SemiBold";
import { Nunito_500Medium } from "@expo-google-fonts/nunito/500Medium";
import { Nunito_700Bold } from "@expo-google-fonts/nunito/700Bold";

/** Only the weights the design system uses; each weight is its own family, so no `font-weight` on text. */
export const fonts = { Fredoka_600SemiBold, Nunito_500Medium, Nunito_700Bold };
