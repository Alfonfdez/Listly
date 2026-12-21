# Patches

`patch-package` rewrites installed packages after `npm install` / `npm ci`
(`postinstall` in `ListlyApp/package.json`). EAS runs that hook too, so the
build uses the patched sources.

## `expo-modules-core+57.0.26.patch`

**Why (1):** Android drops an Expo activity-result launcher when it destroys and
re-creates `MainActivity` (system font/display size, locale change, or the
activity being replaced after switching apps). Expo kept the launchers only in
`keyToRequestCode`, so the next `launchImageLibraryAsync` / `launchCameraAsync`
rejected with:

```
java.lang.IllegalStateException: Attempting to launch an unregistered
ActivityResultLauncher with contract ...ImageLibraryContract
```

The picker stayed dead until the process restarted.

**What it does (1):** backports Expo PR
[#49634](https://github.com/expo/expo/pull/49634) (issue
[#50386](https://github.com/expo/expo/issues/50386)) into
`android/.../activityresult/AppContextActivityResultRegistry.kt`:
when `launch()` finds no request code it calls `reregister()`, which registers
the key against the live Activity (marshalled to the main thread) and returns
the new request code. If there is no live Activity the original exception is
still thrown.

**Why (2):** Android's Expo shared-object registry can release a JS shared
object while an async native call is still queued on another thread. Under
concurrent `expo-sqlite` calls this surfaced as:

```
Failed to refresh lists: Call to function 'NativeDatabase.prepareAsync'
has been rejected. ... Cannot use shared object that was already released
```

The refresh failed, the generic error toast appeared and the UI kept stale
item names, allowing a duplicate item name to be added.

**What it does (2):** backports Expo PR
[#49807](https://github.com/expo/expo/pull/49807) (issues
[#49799](https://github.com/expo/expo/issues/49799),
[#48995](https://github.com/expo/expo/issues/48995)) into
`android/.../kotlin/functions/BaseAsyncFunctionComponent.kt`,
`AsyncFunctionComponent.kt` and `SuspendFunctionComponent.kt`: async functions
retain strong references to shared-object argument JS objects on the JS thread
until argument conversion finishes, then clear them in `finally`. On 57.0.26 the
runtime comes from `appContext.runtime` because `ConverterContext` does not
exist yet. The JS database layer also serializes reads and writes as a second
line of defence.

**Remove it** when `expo-modules-core` is upgraded to a version containing both
fixes (58 or later). The patch is version-specific: `patch-package` will warn
and skip it if the package version changes, so re-target or delete it at that
point. `src/utils/pickerErrors.ts` still shows a restart message if a launcher
is ever rejected again.
