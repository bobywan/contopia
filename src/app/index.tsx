import { HomeScreen } from "@/features/home/HomeScreen";
import { InstallHelp } from "@/features/pwa/InstallHelp";

export default function HomeRoute() {
  return <HomeScreen banner={<InstallHelp dismissible />} />;
}
