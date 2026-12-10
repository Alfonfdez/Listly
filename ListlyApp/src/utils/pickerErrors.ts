const UNREGISTERED_LAUNCHER = 'Attempting to launch an unregistered ActivityResultLauncher';

/**
 * True when Expo rejected a launch because the ActivityResultLauncher was
 * dropped with the Activity (font/display change or app switch on Android).
 * Only a process restart re-registers it; `patches/expo-modules-core` makes
 * the launcher re-register itself, so this is the fallback when it cannot.
 */
export function isUnregisteredLauncherError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);
  return message.includes(UNREGISTERED_LAUNCHER);
}
