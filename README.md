<a href="https://1227akash.github.io/Horizon-Player/"><img width="100%" src="docs/horizon-banner.jpg" alt="Horizon Player — Music, video and streaming for Android"></a>

<p align="center"><a href="https://github.com/1227akash/Horizon-Player/releases/latest"><strong>Download APK</strong></a> · <a href="https://1227akash.github.io/Horizon-Player/">Website</a> · <a href="CHANGELOG.md">Changelog</a> · <a href="#build-from-source">Build from source</a></p>

## Horizon Player

An open-source Android player for local videos, music and online streams. Resume a movie from Home, explore your music by artist or decade, and keep listening while you browse.

### What’s new in v1.7.1

- A time-based greeting and Quick access bring recent media to the front of Home.
- The full music player slides down to the mini player. Queue preparation and artwork lookup run off the UI thread.
- The app requests the highest supported refresh rate at the current resolution. Actual performance depends on the device and system settings.

## Screenshots

| Home | Music feed | Artist spotlight |
| :---: | :---: | :---: |
| <a href="docs/screenshots/home.webp"><img width="248" alt="Home — Continue watching or open recent media" src="docs/screenshots/home.webp"></a> | <a href="docs/screenshots/music-feed.webp"><img width="248" alt="Music feed — Library mixes and listening history" src="docs/screenshots/music-feed.webp"></a> | <a href="docs/screenshots/artists.webp"><img width="248" alt="Artist spotlight — Artist pages and recent tracks" src="docs/screenshots/artists.webp"></a> |

| Now playing | Audio information | Online streaming |
| :---: | :---: | :---: |
| <a href="docs/screenshots/now-playing.webp"><img width="248" alt="Now playing — Artwork and playback controls" src="docs/screenshots/now-playing.webp"></a> | <a href="docs/screenshots/audio-info.webp"><img width="248" alt="Audio information — Sample rate, levels and spectrogram" src="docs/screenshots/audio-info.webp"></a> | <a href="docs/screenshots/streaming.webp"><img width="248" alt="Online streaming — Stream links and manage downloads" src="docs/screenshots/streaming.webp"></a> |

[Open the interactive gallery](https://1227akash.github.io/Horizon-Player/#gallery)

## ⚡ Core Architecture

| Layer | Technology | Capability |
| :--- | :--- | :--- |
| **Video Engine** | `mpv` + `FFmpeg` | `HW+ Direct` decoding, 10-bit HDR, portrait & landscape PiP (`standard` Vulkan + GLES on Android 9.0+, `noVulkan` OpenGL ES-only on Android 8.0+) |
| **Renderer** | `libplacebo` | High-precision tone-mapping, custom GLSL shaders & reference color accuracy |
| **Bit-Perfect Audio** | `Oboe C++` (Exclusive MMAP) | Bypasses Android AudioFlinger resampling for raw USB DAC lossless output |
| **Audiophile DSP** | `15-Band Parametric EQ` | Native C++ PEQ + searchable **AutoEQ** headphone & IEM catalog |
| **Interface** | `Material 3 Expressive` | **Android 17 Frosted Depth** settings, **Liquid Glass**, rounded docked/floating nav & top bars, app-wide hold tooltips, OLED dark theme, high-refresh tablet UI |
| **YouTube & SponsorBlock** | `InnerTube + BotGuard + Cipher + SponsorBlock` | Ad-free **YouTube** & **YouTube Music** hub up to **4K (2160p)** with Quick Picks, Liked Music, visual chapters, per-page Card/Grid/List layouts, pause/resume downloads & **Video ↔ Audio** switching |
| **Privacy & Vault** | `Biometric Vault` | Hardware-backed Secure Folder lock, HTTPS-enforced public network connections, 100% offline local playback, zero ads & zero telemetry |

---

## ✨ Feature Matrix

- **🎧 Bit-Perfect USB DAC & Signal Path:**
  - Exclusive AAudio/MMAP native C++ output (`horizonplayer_audio`) with USB DAC userspace driver, bit-perfect mixer bypass, and dedicated external USB DAC (`TYPE_USB_DEVICE`) auto-detection.
  - Real-time **Signal Path** & hardware route inspection inside Audio Information and codec badges, plus **Audio Analysis & Spectrogram** (PCM peak/RMS/full-scale metrics, **Compare a file**, per-channel FFT spectrograms, and PNG export).
- **🎛️ 15-Band Parametric EQ, Clear Voice & AutoEQ:**
  - Native C++ 15-band PEQ with target curve presets, **AutoEQ `.txt` parametric EQ import** & online searchable headphone/IEM catalog, **EBU R128 Loudnorm**, **Headphone Crossfeed**, **Channel Balance**, **Per-Output Audio Profiles**, and separate **1-Tap Clear Voice (Dialogue Focus)** for Video & Audio players.
- **🎵 Hi-Res Music & Synced Lyrics:**
  - 3-column tablet landscape player, spinning circular disc **MiniPlayer** with artwork crossfades, animated track transitions & swipe-to-dismiss, selectable **Currently Playing Indicator** styles (**Frosted Pill**, **Spinning Vinyl**, **Equalizer Chip**), waveform seekbar, **Audio Pulsing** spotlight, `.cue` sheet chapter parsing, **Edit Tags**, **Smart Playlists**, **Listening Insights**, **Car / Driving Mode**, **Android Auto**, A-B loop, sleep timer, and crisp zero-blur embedded/online synced lyrics with per-letter wave animation, vertical LRC wipe, borderless fading lyric strip, and translation.
- **📺 Ad-Free YouTube Hub & Video ↔ Audio Switching:**
  - Dedicated swipeable **YouTube** tab (**Subscriptions**, **Music**, **Playlist**, **Saved** / **Disliked**, **History**, **Download**) featuring an integrated **YouTube Music** hub (**Quick Picks**, **Liked Music**, mood chips, albums/playlists/artists, **Start Endless Radio**, **Skip Non-Music Intro/Outro**, **Swipe-to-Queue**, **Commute / Offline Queue Preloader**, **Instant Video ↔ Lyrics/Art Switch**, live search suggestions & Music Search), independent per-page **Grid / List / Card** layouts, auto-hiding/auto-revealing top bar, configurable YouTube back button & Back-to-close-app focus mode, account subscription & playlist sync, sticky channel-specific **Video / Playlist** views + **Clear Subscriptions**, **Members only** video badges, Watch Details with visual chapters, comments, VTT captions, **SponsorBlock** auto-skip, direct **Share**, in-player **Like / Dislike** recommendation controls (with accidental-tap confirmation), public storage downloads with resolution picker, direct-stream fallback, and **Pause / Resume**, resilient cipher/PoToken stream resolution, and playback up to **4K (2160p)** via a bounded-range loopback proxy.
  - Switch cleanly between **Video** and **Audio-Only** mode or pick video quality via top-right player controls and `InAppMusicPlayer`, with press-and-hold tooltips across controls, smooth Next/Previous track transitions, reliable detached queue advance, auto-pause on incoming/outgoing calls (even in PiP), and smart reopen directly into YouTube playback when active in the background.
- **🎬 Pro Video, Subtitles & Movies Hub:**
  - Merged **Movies / Videos** browser (swipeable Folders & All Videos) alongside **Music** and **YouTube** tabs, **OpenSubtitles REST API v1** search & download, **Night Warm Tint**, **Dim Screen on Long Pause**, **Battery Saver** & **Always-Cool Thermal Mode**, **Custom Gesture Macros**, **Continue Watching** home-screen widget, merged series episode sheets, instant Movie Details with TMDB episode thumbnails/descriptions, **Cinemeta** fallback, watched indicators, and crisp SVG format badges (`MP4`, `H.265`, `AV1`, `10-BIT`, `5.1`, `SRT`).
- **🌐 Network, DLNA Casting & Media Servers:**
  - Zero-dependency **DLNA / UPnP TV & Speaker Casting**, plus direct streaming from SMB, FTP, WebDAV, and custom URLs (HTTPS-enforced for non-local/public servers).
- **🔮 Liquid Glass & Tablet Smoothness:**
  - Floating & Full Docked navigation bar styles with per-tab glow, matching frosted translucent top & bottom bars across sub-category strips, **Android 17 Frosted Depth** preference UI, native high-refresh-rate (`90Hz`/`120Hz`) UI scheduling, reduced-motion-aware `AnimatedContent`/`Crossfade`/list-item transitions, non-blocking inline toast overlays, OLED dark theme, squircle iconography, and responsive gesture controls.
- **🛡️ 100% Private:**
  - Biometric Secure Folder, no ads, no tracking, no analytics.

---

## 📦 Release Variants

| Flavor | Rendering Backend | Minimum Android | Best For |
| :--- | :--- | :--- | :--- |
| **`standard`** | Vulkan + OpenGL ES (`libmpv` + `libplacebo`) | **Android 9.0+** (API 28) | Modern phones & tablets (e.g., `arm64-v8a` devices) |
| **`noVulkan`** | OpenGL ES only (`mpvlib-no-vulkan`) | **Android 8.0+** (API 26) | Android 8.x devices, older GPUs & 32-bit `armeabi-v7a` car head units |

Both flavors share the exact same UI, YouTube/YouTube Music hub, synced lyrics, DSP, and bit-perfect USB DAC audio engine.

---

## Build from source

```bash
# Standard (Vulkan + GLES, Android 9.0+)
./gradlew assembleStandardDebug
./gradlew assembleStandardRelease

# No-Vulkan (OpenGL ES-only, Android 8.0+)
./gradlew assembleNoVulkanDebug -PtargetAbi=armeabi-v7a
./gradlew assembleNoVulkanRelease -PtargetAbi=armeabi-v7a
```

---

## 📄 License

Maintained & branded by **Akash Tiwari** ([1227akash](https://github.com/1227akash)).

Licensed under **AGPL-3.0** — see [LICENSE](LICENSE). Based on the original open-source [mpvHz-Player](https://github.com/Krishna1998/mpvHz-Player) by **Krishna1998**.
