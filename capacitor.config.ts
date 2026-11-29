/**
 * PullThru (pullthru.co.za) — Native Android Google Play Store Configuration (Capacitor)
 * Package ID: com.pullthru.za
 *
 * Strategy:
 * - Guests clicking a WhatsApp link open `https://pullthru.co.za/e/[slug]` (or Android App Links
 *   if they have the Google Play Store app installed).
 * - Hosts & regular users download the official Android app from the Google Play Store.
 */

const capacitorConfig = {
  appId: "com.pullthru.za",
  appName: "PullThru",
  webDir: "public",
  server: {
    url: process.env.CAPACITOR_SERVER_URL || "https://pullthru.co.za/?source=play_twa",
    cleartext: process.env.NODE_ENV === "development",
    errorPath: "offline.html",
    allowNavigation: [
      "pullthru.co.za",
      "*.pullthru.co.za",
    ],
  },
  android: {
    backgroundColor: "#FAF8F5",
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false,
    appendUserAgent: "PullThruAndroidApp",
  },
  plugins: {
    SystemBars: {
      insetsHandling: "css",
      style: "LIGHT",
    },
  },
};

export default capacitorConfig;
