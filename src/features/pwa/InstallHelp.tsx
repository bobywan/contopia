import { useState, useSyncExternalStore } from "react";
import { Text, View } from "react-native";
import { fr } from "@/i18n/fr";
import {
  dismissInstallHelp,
  getPwaState,
  isInstalled,
  isInstallHelpDismissed,
  isIos,
  promptInstall,
  subscribePwa,
} from "@/services/pwa/pwa";
import { Button } from "@/ui/Button";

export function InstallHelp() {
  const { canPromptInstall } = useSyncExternalStore(subscribePwa, getPwaState);
  const [hidden, setHidden] = useState(() => isInstalled() || isInstallHelpDismissed());
  const ios = isIos();
  if (hidden || (!ios && !canPromptInstall)) return null;

  const dismiss = () => {
    dismissInstallHelp();
    setHidden(true);
  };

  return (
    <View className="rounded-card gap-3 bg-white p-4">
      <Text className="text-night text-base font-semibold">{fr.pwa.installTitle}</Text>
      <Text className="text-ink text-sm">{ios ? fr.pwa.installIos : fr.pwa.installHelp}</Text>
      <View className="flex-row flex-wrap gap-2">
        {ios ? null : <Button label={fr.pwa.install} onPress={() => void promptInstall()} />}
        <Button label={fr.pwa.dismiss} variant="secondary" onPress={dismiss} />
      </View>
    </View>
  );
}
