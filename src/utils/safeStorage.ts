export const PLAY_APP_STORAGE_KEY = "isPlayApp";
export const PLAY_TWA_ALT_KEY = "pullthru_is_play_twa";

export const safeStorage = {
  get(key: string): string | null {
    if (typeof window === "undefined") return null;
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string): boolean {
    if (typeof window === "undefined") return false;
    try {
      window.localStorage.setItem(key, value);
      return true;
    } catch {
      return false;
    }
  },
  remove(key: string): boolean {
    if (typeof window === "undefined") return false;
    try {
      window.localStorage.removeItem(key);
      return true;
    } catch {
      return false;
    }
  },
  keys(): string[] {
    if (typeof window === "undefined") return [];
    try {
      const result: string[] = [];
      for (let i = 0; i < window.localStorage.length; i += 1) {
        const k = window.localStorage.key(i);
        if (k !== null) result.push(k);
      }
      return result;
    } catch {
      return [];
    }
  },
  getSession(key: string): string | null {
    if (typeof window === "undefined") return null;
    try {
      return window.sessionStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setSession(key: string, value: string): boolean {
    if (typeof window === "undefined") return false;
    try {
      window.sessionStorage.setItem(key, value);
      return true;
    } catch {
      return false;
    }
  },
};

interface CapacitorLikeWindow {
  Capacitor?: {
    isNativePlatform?: () => boolean;
    getPlatform?: () => string;
  };
  androidBridge?: unknown;
}

export function detectPlayAppMode(): boolean {
  if (typeof window === "undefined") return false;
  try {
    if (
      safeStorage.getSession(PLAY_APP_STORAGE_KEY) === "1" ||
      safeStorage.getSession(PLAY_TWA_ALT_KEY) === "1" ||
      safeStorage.get(PLAY_TWA_ALT_KEY) === "1"
    ) {
      return true;
    }

    const capWin = window as unknown as CapacitorLikeWindow;
    const isCapacitorNative =
      Boolean(capWin.Capacitor?.isNativePlatform?.()) ||
      capWin.Capacitor?.getPlatform?.() === "android" ||
      Boolean(capWin.androidBridge);

    const ua = typeof navigator !== "undefined" ? navigator.userAgent || "" : "";
    const isCustomAppUa = /PullThruAndroidApp/i.test(ua);

    let isStandalone = false;
    try {
      isStandalone =
        typeof window.matchMedia === "function" &&
        window.matchMedia("(display-mode: standalone)").matches;
    } catch {
      isStandalone = false;
    }

    const search = window.location?.search || "";
    const params = new URLSearchParams(search);
    const referrer = typeof document !== "undefined" ? document.referrer || "" : "";

    const isTwaOrNative =
      params.get("source") === "play_twa" ||
      params.get("isPlayApp") === "1" ||
      referrer.includes("android-app://com.pullthru.za") ||
      isStandalone ||
      "getDigitalGoodsService" in window ||
      isCapacitorNative ||
      isCustomAppUa;

    if (isTwaOrNative) {
      safeStorage.setSession(PLAY_APP_STORAGE_KEY, "1");
      safeStorage.setSession(PLAY_TWA_ALT_KEY, "1");
      safeStorage.set(PLAY_TWA_ALT_KEY, "1");
      return true;
    }
  } catch {
    // Never crash in restricted WebView / private browsing contexts
  }
  return false;
}
