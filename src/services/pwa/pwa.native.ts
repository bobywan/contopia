import type { PwaState } from "./types";

// Native apps are installed and updated by the stores: nothing to do.
const STATE: PwaState = { updateReady: false, canPromptInstall: false };

export const getPwaState = (): PwaState => STATE;
export const subscribePwa =
  (_listener: () => void): (() => void) =>
  () => {};
export const startPwa = (): void => {};
export const applyUpdate = (): void => {};
export const promptInstall = async (): Promise<void> => {};
export const isInstalled = (): boolean => true;
export const getAppVersion = (): string | null => null;
export const isIos = (): boolean => false;
export const isInstallHelpDismissed = (): boolean => true;
export const dismissInstallHelp = (): void => {};
