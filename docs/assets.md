# Assets — Listly

All image assets live in `ListlyApp/assets/`. Expo reads them from `app.json` and uses them across platforms.

## The mark

The Listly mark is **three list rows** (a bullet dot + a rounded bar each), with the **middle row checked** (an outlined dot containing a checkmark) and a cyan gradient; the other two rows use the dark slate fill. Colors come from the light theme (`#0891B2` / `#22D3EE` gradient, `#1E293B` bars) on a **white** background, in the same spirit as Finly's gradient-on-white icon.

The mark is defined as SVG and rasterized by a small generator at `ListlyApp/scripts/gen-assets.mjs` (writes all six files). `sharp` is a devDependency, so run it directly:

```bash
cd ListlyApp
node scripts/gen-assets.mjs
```

## Asset reference

| File | Purpose | Dimensions | Safe zone / Notes |
|---|---|---|---|
| `icon.png` | Primary app icon (iOS home screen, Android non-adaptive, Expo manifest) | 1024 × 1024 px | Full square, do not add rounded corners — the OS applies its own mask |
| `android-icon-background.png` | Bottom layer of Android adaptive icon | 1024 × 1024 px | Full bleed. Solid color or pattern behind the foreground |
| `android-icon-foreground.png` | Top layer of Android adaptive icon | 1024 × 1024 px | Artwork authored at `scale(0.9)` (mark fills ~49% of the canvas width, comfortable padding inside the Android 66% safe zone) |
| `android-icon-monochrome.png` | Android 13+ Material You wallpaper-themed icon | 1024 × 1024 px | Single-color flat version (white on transparent) at the same `scale(0.9)` as the foreground |
| `favicon.png` | Browser tab icon (web / PWA) | 1024 × 1024 px (Expo downsizes at export) | |
| `splash-icon.png` | Centered logo during app boot (native splash) | 1024 × 1024 px | The mark is authored at `scale(1.0)` and fills ~54% of the canvas width, centered. Background color configured in `app.json` |

## app.json mapping

```json
{
  "expo": {
    "name": "Listly",
    "slug": "listly",
    "icon": "./assets/icon.png",
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/android-icon-foreground.png",
        "backgroundColor": "#E6F4FE",
        "backgroundImage": "./assets/android-icon-background.png",
        "monochromeImage": "./assets/android-icon-monochrome.png"
      },
      "allowBackup": false,
      "predictiveBackGestureEnabled": false
    },
    "web": {
      "favicon": "./assets/favicon.png"
    },
    "plugins": [
      [
        "expo-splash-screen",
        {
          "image": "./assets/splash-icon.png",
          "resizeMode": "contain",
          "backgroundColor": "#0F172A"
        }
      ],
      "expo-sqlite",
      "expo-sharing",
      "react-native-quick-crypto"
    ],
    "owner": "alfonfdez",
    "extra": {
      "eas": {
        "projectId": "5ecab19f-a756-4fc6-92f4-63a4b9b496ce"
      }
    }
  }
}
```

## Format requirements

- **Format**: PNG with transparent background where applicable.
- **Quality**: PNG-24 or PNG-32, no visible quality loss.
- **Size**: Each file must not exceed 1 MB.
- **Compatibility**: Files must be readable by Expo's build system (EAS Build and expo publish).

## Startup behavior

The native Expo splash (`expo-splash-screen` plugin in `app.json`) only works on native builds. `App.tsx` calls `SplashScreen.preventAutoHideAsync()` on native, renders nothing while the database initializes, and calls `SplashScreen.hideAsync()` once initialization settles. On web there is no custom in-app splash screen: the page stays blank until the database is ready.