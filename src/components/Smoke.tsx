"use client";

import { useEffect, useRef } from "react";
import { startSmoke } from "@/lib/smoke/controller";

/** Black smoke behind the whole page. It follows the pointer. */
export function Smoke() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => startSmoke(host.current!), []);
  return <div ref={host} aria-hidden="true" className="smoke" />;
}
