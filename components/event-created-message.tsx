"use client";

import * as React from "react";
import { CheckCircle } from "lucide-react";

export function EventCreatedMessage() {
  const [visible, setVisible] = React.useState(true);

  React.useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setVisible(false);
    }, 2000);

    return () => window.clearTimeout(timeoutId);
  }, []);

  if (!visible) {
    return null;
  }

  return (
    <div className="mb-6 rounded-2xl border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50 dark:bg-emerald-900/20 px-5 py-4 text-emerald-700 dark:text-emerald-300 text-sm font-black flex items-center gap-3">
      <CheckCircle className="w-5 h-5 shrink-0" />
      Event created successfully!
    </div>
  );
}
