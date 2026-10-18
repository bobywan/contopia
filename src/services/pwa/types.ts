export interface PwaState {
  /** A new web version is installed and waits for the parent to apply it. */
  updateReady: boolean;
  /** The browser offered to install the app (Android, desktop Chrome/Edge). */
  canPromptInstall: boolean;
}
