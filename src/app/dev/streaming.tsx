import { Redirect } from "expo-router";

import { StreamingSpikeScreen } from "@/features/dev-tools/StreamingSpikeScreen";

export default function DevStreamingRoute() {
  if (!__DEV__) return <Redirect href="/" />;
  return <StreamingSpikeScreen />;
}
