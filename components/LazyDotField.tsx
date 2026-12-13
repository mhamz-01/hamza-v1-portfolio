"use client";

import dynamic from "next/dynamic";

// three.js (~600 KB) only matters for the dot-field background, which is decorative and
// aria-hidden. Load it in its own chunk after the page is interactive instead of blocking it.
// ssr:false has to live in a client component, which is why this wrapper exists.
const DotField = dynamic(() => import("@/components/DotField"), { ssr: false, loading: () => null });

export default function LazyDotField() {
  return <DotField />;
}
