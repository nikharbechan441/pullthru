"use client";

import { useEffect, useState } from "react";
import { detectPlayAppMode } from "@/utils/safeStorage";

export function detectPlayTwaSync(): boolean {
  return detectPlayAppMode();
}

export function useIsPlayApp(): boolean {
  const [isPlayApp, setIsPlayApp] = useState<boolean>(false);

  useEffect(() => {
    setIsPlayApp(detectPlayAppMode());
  }, []);

  return isPlayApp;
}
