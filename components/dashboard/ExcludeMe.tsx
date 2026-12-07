"use client";

import { useEffect } from "react";

/**
 * Once you've signed in to the dashboard, this browser stops counting in Umami
 * (Umami skips any browser where localStorage "umami.disabled" is set), so your
 * own visits to your site don't inflate the numbers.
 */
export default function ExcludeMe() {
  useEffect(() => {
    try { localStorage.setItem("umami.disabled", "1"); } catch { /* private mode */ }
  }, []);
  return null;
}
