import { InstallHelp } from "@/features/pwa/InstallHelp";
import { SettingsScreen } from "@/features/settings/SettingsScreen";

export default function SettingsRoute() {
  return <SettingsScreen install={<InstallHelp dismissible={false} />} />;
}
