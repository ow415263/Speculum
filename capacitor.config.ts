import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  // ── App identity ────────────────────────────────────────────────────────────
  appId: 'com.speculum.specuflux',
  appName: 'Specuflux',

  // ── Web source ───────────────────────────────────────────────────────────────
  // Points to Vite's build output directory
  webDir: 'dist',

  // ── Server (dev / live reload) ───────────────────────────────────────────────
  // Uncomment the `url` line to use live-reload from your Mac during development.
  // Find your Mac's local IP with: ipconfig getifaddr en0
  // The iOS device/simulator must be on the same Wi-Fi network.
  server: {
    // ⚡ LIVE RELOAD — pointing at Vite dev server on your Mac
    url: 'http://192.168.2.21:5174',
    cleartext: true,
    androidScheme: 'https',
    iosScheme: 'capacitor',
    allowNavigation: ['images.unsplash.com'],
  },

  // ── iOS specific ─────────────────────────────────────────────────────────────
  ios: {
    // The Xcode scheme name (should match appName or be set manually)
    scheme: 'Specuflux',

    // NOTE: iOS minimum version (16.0) is set in Xcode:
    //   App target → General → Minimum Deployments → iOS 16.0

    // Background modes needed (none for this MVP)
    // backgroundModes: [],

    // Content insets — respect the safe area (notch, Dynamic Island, home indicator)
    contentInset: 'always',

    // Allow scrolling the WKWebView (Capacitor default is false for app-like feel)
    scrollEnabled: false,

    // NOTE: Keyboard resize is handled via Capacitor's keyboard plugin if needed.
    // Install @capacitor/keyboard and configure via plugin config below.

    // Build settings
    buildOptions: {
      // Set to a valid Apple Development Team ID when you have one
      // developmentTeam: 'XXXXXXXXXX',
    },
  },

  // ── Plugin configuration ─────────────────────────────────────────────────────
  plugins: {
    // ── Camera ───────────────────────────────────────────────────────────────
    Camera: {
      // Present the camera as a native UIImagePickerController sheet
      // rather than inline in the WKWebView
      presentationStyle: 'fullscreen',
      saveToGallery: false,
      correctOrientation: true,
    },

    // ── Geolocation ──────────────────────────────────────────────────────────
    Geolocation: {
      // Request precise location (vs. approximate)
      preciselocation: true,
    },

    // ── Haptics (used for tap-in feedback & XP toasts) ───────────────────────
    // No configuration needed — we call it directly in code.

    // ── Splash screen (optional — remove if no splash image added) ───────────
    SplashScreen: {
      launchShowDuration: 0,        // 0 = don't show the default white splash
      launchAutoHide: true,
      backgroundColor: '#0a0a0a',   // match app background
      androidSplashResourceName: 'splash',
      androidScaleType: 'CENTER_CROP',
      showSpinner: false,
      splashFullScreen: true,
      splashImmersive: true,
    },
  },
};

export default config;
