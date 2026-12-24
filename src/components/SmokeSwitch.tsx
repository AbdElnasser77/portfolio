"use client";

import { useSyncExternalStore } from "react";
import { smokeSwitch } from "@/lib/smoke/signals";

/** Invisible, but keeping its space, until the smoke is known to work. */
export function SmokeSwitch() {
  const state = useSyncExternalStore(smokeSwitch.watch, smokeSwitch.read, smokeSwitch.readOnServer);
  return (
    <button
      type="button"
      role="switch"
      aria-checked={state === "on"}
      onClick={() => smokeSwitch.choose(state === "on" ? "off" : "on")}
      className={`smoke-switch group flex cursor-pointer items-center gap-2 py-2 text-soft hover:text-ink ${state === "hidden" ? "invisible" : ""}`}
    >
      Smoke
      <span aria-hidden="true" className="flex h-4 w-7 items-center rounded-full border border-current px-0.5">
        <span className="size-2.5 rounded-full border border-current transition-transform duration-150 group-aria-checked:translate-x-3 group-aria-checked:bg-current" />
      </span>
    </button>
  );
}
