import { Text, View } from "react-native";

export function IssueList({ messages }: { messages: readonly string[] }) {
  if (messages.length === 0) return null;
  return (
    <View accessibilityLiveRegion="polite" className="gap-1">
      {[...new Set(messages)].map((message) => (
        <Text key={message} className="text-coral text-sm">
          {message}
        </Text>
      ))}
    </View>
  );
}
