"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { startAnalytics } from "@/scripts/analytics";

export default function Analytics() {
  const pathname = usePathname();
  useEffect(() => startAnalytics(), [pathname]);
  return null;
}
