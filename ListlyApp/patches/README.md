# Patches

`patch-package` rewrites installed packages after `npm install` / `npm ci`
(`postinstall` in `ListlyApp/package.json`). EAS runs that hook too, so the
build uses the patched sources.

## `expo-modules-core+57.0.26.patch`

**Why:** Android drops an Expo activity-result launcher when it destroys and
re-creates `MainActivity` (system font/display size, locale change, or the
activity being replaced after switching apps). Expo kept the launchers only in
`keyToRequestCode`, so the next `launchImageLibraryAsync` / `launchCameraAsync`
rejected with:

```
java.lang.IllegalStateException: Attempting to launch an unregistered
ActivityResultLauncher with contract ...ImageLibraryContract
```

The picker stayed dead until the process restarted.

**What it does:** backports Expo PR
[#49634](https://github.com/expo/expo/pull/49634) (issue
[#50386](https://github.com/expo/expo/issues/50386)) into
`android/.../activityresult/AppContextActivityResultRegistry.kt`:
when `launch()` finds no request code it calls `reregister()`, which registers
the key against the live Activity (marshalled to the main thread) and returns
the new request code. If there is no live Activity the original exception is
still thrown.

**Remove it** when `expo-modules-core` is upgraded to 58 or later (the fix
shipped there). The patch is version-specific: `patch-package` will warn and
skip it if the package version changes, so re-target or delete it at that
point. `src/utils/pickerErrors.ts` still shows a restart message if a launcher
is ever rejected again.
