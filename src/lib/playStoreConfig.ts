export const PLAY_STORE_URL =
  "https://play.google.com/store/apps/details?id=com.pullthru.za";

export const IS_PLAY_STORE_LIVE =
  process.env.NEXT_PUBLIC_PLAY_STORE_LIVE === "true" ||
  process.env.VITE_PLAY_STORE_LIVE === "true";
