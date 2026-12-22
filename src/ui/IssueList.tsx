import { Text, View } from "react-native";
import { Pictogram } from "./Pictogram";
import { usePalette } from "./theme";

export function IssueList({ messages }: { messages: readonly string[] }) {
  const palette = usePalette();
  if (messages.length === 0) return null;
  return (
    <View accessibilityLiveRegion="polite" className="gap-1 lg:w-full">
      {[...new Set(messages)].map((message) => (
        <View key={message} className="flex-row items-start gap-2">
          <Pictogram name="alert-circle-outline" size={20} color={palette.error} />
          <Text className="font-body text-body-md text-error flex-1">{message}</Text>
        </View>
      ))}
    </View>
  );
}
