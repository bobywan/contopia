import { Redirect } from "expo-router";

import { StoryGenerationTestScreen } from "@/features/dev-tools/StoryGenerationTestScreen";

export default function DevStreamingRoute() {
  if (!__DEV__) return <Redirect href="/" />;
  return <StoryGenerationTestScreen />;
}
