"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    dataLayer: Array<Record<string, unknown>>;
  }
}

export const useGTM = () => {
  useEffect(() => {
    window.dataLayer = window.dataLayer || [];
  }, []);

  const pushEvent = (
    eventName: string,
    eventParams: Record<string, unknown> = {},
  ) => {
    if (typeof window !== "undefined") {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({
        event: eventName,
        ...eventParams,
      });
    }
  };

  return { pushEvent };
};
