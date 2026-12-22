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

/** `dismissible`: the home banner can be hidden for good; the settings keep the button. */
export function InstallHelp({ dismissible }: { dismissible: boolean }) {
  const { canPromptInstall } = useSyncExternalStore(subscribePwa, getPwaState);
  const [hidden, setHidden] = useState(
    () => isInstalled() || (dismissible && isInstallHelpDismissed()),
  );
  const ios = isIos();
  if (hidden || (!ios && !canPromptInstall)) return null;

  const dismiss = () => {
    dismissInstallHelp();
    setHidden(true);
  };

  return (
    <View className="rounded-card border-outline bg-surface-container gap-3 border-2 border-b-4 p-4">
      <Text className="font-title text-title-md text-primary">{fr.pwa.installTitle}</Text>
      <Text className="font-body text-body-md text-on-surface">
        {ios ? fr.pwa.installIos : fr.pwa.installHelp}
      </Text>
      <View className="flex-row flex-wrap gap-2">
        {ios ? null : <Button label={fr.pwa.install} onPress={() => void promptInstall()} />}
        {dismissible ? (
          <Button label={fr.pwa.dismiss} variant="secondary" onPress={dismiss} />
        ) : null}
      </View>
    </View>
  );
}
