"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { LoadingScreen } from "@/components/LoadingScreen";
import { SmoothScroll } from "@/components/SmoothScroll";

export function PortfolioFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname === "/dispatch") return children;
  return <SmoothScroll><LoadingScreen>{children}</LoadingScreen></SmoothScroll>;
}
