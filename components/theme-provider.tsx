"use client"

import * as React from "react"
import dynamic from "next/dynamic"

// Suppress the specific React 19 warning caused by next-themes script injection
if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
  const orig = console.error;
  console.error = (...args: unknown[]) => {
    if (typeof args[0] === 'string' && args[0].includes('Encountered a script tag')) {
      return;
    }
    orig.apply(console, args);
  };
}

const NextThemesProvider = dynamic(
  () => import("next-themes").then((mod) => mod.ThemeProvider),
  { ssr: true }
)

export function ThemeProvider({
  children,
  ...props
}: any) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>
}
