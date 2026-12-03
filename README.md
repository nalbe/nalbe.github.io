# nalbe.github.io

Personal GitHub Pages site: https://nalbe.github.io/

Built as a small static site (plain HTML + CSS + a thin ES-module layer,
no framework and no build step) presenting a selection of projects, with
an animated background, live GitHub stats and a color-theme switcher.
Hosted for free on GitHub Pages.

## Interactive layer

- `assets/css/style.css` - tokens, layout, three color themes (`arc`,
  `mono`, `paper`, switchable from the top bar, stored in `localStorage`).
- `assets/css/effects.css` - aurora wash, cursor spotlight, scroll-reveal
  animations, the LED easter-egg mode; everything motion-related is off
  under `prefers-reduced-motion`.
- `assets/js/` - one module per task: `bg-field.js` (canvas, palette,
  pointer plumbing) and `field-physics.js` (the motion of the field:
  every node free-falls in the softened Newtonian potential of the
  pointer, `GM*d/(d^2+eps^2)^1.5` - inverse-square outside the softening
  radius, harmonic inside, no singularity and no repulsive core. A body
  that misses the pointer comes back out and traces a precessing
  ellipse; a fast one swings past once and leaves on a hyperbola; speeds
  peak at perigee, so nothing is dragged around on a wire. Gravity is
  conservative, so the only population change is recycling bodies that
  gravitational assists from a moving pointer have heated past
  `recycleSpeed`; fixed 1/120 s sub-steps keep the trajectory accurate and
  frame-rate independent), `hero.js`
(title scramble + tagline typewriter), `tiles.js` (card tilt + reveal
+ live metadata, plus `fillGrid`: a repository that has no hand-written
tile gets one cloned from the `<template>` inside the grid, and each grid
decides which repositories it adopts through its `data-fill` list of name
prefixes, where `-` rejects a prefix - `*,-shark8-,-android-` on the
index, `shark8-,android-` on the Android page. Those two lists partition
the account, so every repository shows up on exactly one page and the
`.scope` line under each section heading states, through `data-count`,
how many repositories the other page carries), `filter.js` (search box +
language chips),
  `github.js` (one `users/nalbe/repos` call, cached 10 min),
  `stats.js` (hero counters), `theme.js`, `pointer.js`,
  `led-mode.js` (type `led` for the RGB chase), `prefs.js`, `toast.js`,
  `format.js`, wired up by `main.js`.
- Content lives in the HTML: with JavaScript off the page is still a
  complete, readable list of projects.

## Projects featured

| Project | Language | What it is |
|---------|----------|------------|
| [DisableMenuAcceleration](https://github.com/nalbe/DisableMenuAcceleration) | C++ | Windows tray tool that stops Alt from grabbing focus into the window menu, so input-language hotkeys (Alt/Shift/Ctrl) always work. |
| [Forest](https://github.com/nalbe/Forest) | C++17 | Header-only intrusive forest container with traversal policies and an STL-like interface. |
| [IPushButton](https://github.com/nalbe/IPushButton) | C++ | Zero-allocation Arduino library for robust button handling: debouncing, push, hold, release, rich event detection. |
| [IKeybind](https://github.com/nalbe/IKeybind) | C++ | Templated Arduino keybind manager built on IPushButton; multi-key combinations and event-driven patterns. |
| [TranslitSelection](https://github.com/nalbe/TranslitSelection) | C++ | Multi-language tray utility that fixes selected text typed in the wrong keyboard layout via a global hotkey. |

### Android / GSI page

A second page ([`android.html`](android.html)) lists the Blackview Shark 8
GSI projects and their supporting tools: Magisk / KernelSU modules and
patches, plus the LED chip driver and notification bridge that power the
LED daemon. Linked from the main page hero and a teaser banner.

| Project | Language | What it is |
|---------|----------|------------|
| [shark8-volte-vowifi-gsi-patch](https://github.com/nalbe/shark8-volte-vowifi-gsi-patch) | Smali | VoLTE + VoWiFi (IMS) framework patch for the Shark 8 (MTK MT6789, phh GSI Android 14, MegaFon). |
| [shark8-led-daemon](https://github.com/nalbe/shark8-led-daemon) | C | Native root daemon (chgd) + optional LED GUI driving the notification / charge LED on the Shark 8 GSI; notifications arrive over noty-bridge, no polling loops. |
| [android-aw2033-driver](https://github.com/nalbe/android-aw2033-driver) | C | Standalone AW2033 RGB LED chip controller: register map + on-chip pattern engine, and the awctl CLI for hand-tuning the LED on-device. Linked by the LED daemon as a static library. |
| [android-notify-bridge](https://github.com/nalbe/android-notify-bridge) | Kotlin | Headless NotificationListenerService routing Android notification events to any consumer over abstract Unix sockets - config-driven rules and sinks, decoupled from the LED daemon. |
| [shark8-stock-camera-gsi-port](https://github.com/nalbe/shark8-stock-camera-gsi-port) | Java | Patched stock camera APK for GSI - restores HDR, Night, Panorama via bundled ArcSoft native libs. |
| [shark8-vulkan-gsi-patch](https://github.com/nalbe/shark8-vulkan-gsi-patch) | Shell | Magisk module forcing HWUI onto the Vulkan backend for the Shark 8 GSI. |
| [shark8-gsi-logspam-cosmetics](https://github.com/nalbe/shark8-gsi-logspam-cosmetics) | Shell | KernelSU module silencing SELinux avc find/getattr logspam and ImsProvisioningController noise. |
| [shark8-adb-wifi-lan-persistent](https://github.com/nalbe/shark8-adb-wifi-lan-persistent) | Shell | KernelSU module keeping ADB alive over Wi-Fi on port 5555, firewalled (iptables) to your LAN subnet only. |
| [shark8-custom-bootlogo](https://github.com/nalbe/shark8-custom-bootlogo) | PowerShell | Custom boot logo (splash) for the Shark 8 - MTK lk logo partition image builder and flasher, flashable zip included. |
| [shark8-audiovol-earpiece-fix](https://github.com/nalbe/shark8-audiovol-earpiece-fix) | XML | Fixes the weak call earpiece on the Shark 8: repairs a broken factory dl_gain curve in SpeechVol_AudioParam.xml and shows how to apply it on KernelSU. |
| [shark8-gamemode-gsi](https://github.com/nalbe/shark8-gamemode-gsi) | Shell | KernelSU module + diagnostic kit restoring the stock MTK game mode trigger on an AOSP/PHH GSI. |
| [shark8-smartrefresh-gsi](https://github.com/nalbe/shark8-smartrefresh-gsi) | Shell | KernelSU module + diagnostic kit fixing 120 Hz screen tearing with a clean touch-driven 60/120 Hz governor. |

More repositories: https://github.com/nalbe?tab=repositories

## Local development

No build step, but the JavaScript is loaded as ES modules and the stats
come from `fetch`, so the page has to be served over http - `file://`
blocks module imports. Any static server is enough:

```sh
python -m http.server 8080     # then open http://127.0.0.1:8080/
```

Deployment to GitHub Pages happens automatically from the `main` branch.

## License

[MIT](LICENSE)
