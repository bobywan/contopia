import type { PwaState } from "./types";

type InstallPromptEvent = Event & { prompt: () => Promise<void> };

const DISMISS_KEY = "contopia.installHelpDismissed";

let state: PwaState = { updateReady: false, canPromptInstall: false };
let waitingWorker: ServiceWorker | null = null;
let installPrompt: InstallPromptEvent | null = null;
let updateRequested = false;
let started = false;
const listeners = new Set<() => void>();

function update(patch: Partial<PwaState>): void {
  state = { ...state, ...patch };
  for (const listener of listeners) listener();
}

export function getPwaState(): PwaState {
  return state;
}

export function subscribePwa(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Called once at launch: captures the install prompt and registers the service worker in production. */
export function startPwa(): void {
  if (started || typeof window === "undefined") return;
  started = true;
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    installPrompt = event as InstallPromptEvent;
    update({ canPromptInstall: true });
  });
  window.addEventListener("appinstalled", () => {
    installPrompt = null;
    update({ canPromptInstall: false });
  });

  // Metro serves no sw.js in dev.
  if (__DEV__ || !("serviceWorker" in navigator)) return;
  const container = navigator.serviceWorker;
  const markWaiting = (worker: ServiceWorker) => {
    waitingWorker = worker;
    update({ updateReady: true });
  };
  const track = (worker: ServiceWorker) => {
    worker.addEventListener("statechange", () => {
      // Without a controller this is the first install, not an update.
      if (worker.state === "installed" && container.controller) markWaiting(worker);
    });
  };
  container.addEventListener("controllerchange", () => {
    if (updateRequested) window.location.reload();
  });
  container
    .register("/sw.js")
    .then((registration) => {
      if (registration.waiting && container.controller) markWaiting(registration.waiting);
      if (registration.installing) track(registration.installing);
      registration.addEventListener("updatefound", () => {
        if (registration.installing) track(registration.installing);
      });
      // An installed app is resumed far more often than reloaded: look for a new version then.
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState !== "visible") return;
        // Offline: the next return to the app tries again.
        registration.update().catch(() => {});
      });
    })
    .catch((error: unknown) => console.warn("service worker registration failed", error));
}

/** Activates the waiting version; the page reloads once it controls it. */
export function applyUpdate(): void {
  if (!waitingWorker) return;
  updateRequested = true;
  waitingWorker.postMessage("skipWaiting");
}

export async function promptInstall(): Promise<void> {
  const prompt = installPrompt;
  if (!prompt) return;
  installPrompt = null;
  update({ canPromptInstall: false });
  await prompt.prompt();
}

export function isInstalled(): boolean {
  const standalone = (navigator as Navigator & { standalone?: boolean }).standalone;
  return window.matchMedia("(display-mode: standalone)").matches || standalone === true;
}

/** iPadOS reports itself as a Mac; touch support tells them apart. */
export function isIos(): boolean {
  return (
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
}

/** Written into the page by scripts/build-web.mjs; null in dev. */
export function getAppVersion(): string | null {
  return document.querySelector<HTMLMetaElement>('meta[name="app-version"]')?.content ?? null;
}

export function isInstallHelpDismissed(): boolean {
  return localStorage.getItem(DISMISS_KEY) === "1";
}

export function dismissInstallHelp(): void {
  localStorage.setItem(DISMISS_KEY, "1");
}
