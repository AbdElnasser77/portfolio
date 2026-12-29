"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ScrollTrigger, gsap, mayMove } from "@/lib/motion";
import { emit } from "@/lib/smoke/signals";

export interface Tab {
  /** Also the panel's address, so /#websites opens that tab. */
  id: string;
  title: string;
  panel: React.ReactNode;
}

const STEPS: Record<string, (at: number, count: number) => number> = {
  ArrowRight: (at, count) => (at + 1) % count,
  ArrowLeft: (at, count) => (at - 1 + count) % count,
  Home: () => 0,
  End: (_, count) => count - 1,
};

/** Seconds until the old panel is gone. */
const LEAVING = 0.18;

/**
 * Tabs with a black pill that slides to the chosen one, trailing smoke. Whatever has data-deal in the new panel is
 * dealt in, one after another. On paper and without JavaScript every panel is there, one below the other.
 */
export function Tabs({ label, tabs, children }: { label: string; tabs: Tab[]; children: React.ReactNode }) {
  const [active, setActive] = useState(tabs[0].id);
  // Follows the chosen tab as soon as the old panel has left.
  const [shown, setShown] = useState(tabs[0].id);
  const list = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const motion = useRef<gsap.core.Timeline>(undefined);

  useEffect(() => () => void motion.current?.revert(), []);

  function choose(id: string) {
    if (id === active) return;
    motion.current?.revert();
    const from = pill(list.current!).getBoundingClientRect();
    flushSync(() => setActive(id));
    if (!mayMove()) return setShown(id);

    const moving = pill(list.current!);
    const to = moving.getBoundingClientRect();
    emit({
      place: () => {
        const box = moving.getBoundingClientRect();
        return { x: box.left + box.width / 2, y: box.bottom };
      },
      seconds: 0.45,
      density: 7,
      rise: 0.22,
      radius: 0.035,
    });
    motion.current = gsap
      .timeline()
      .fromTo(
        moving,
        { x: from.left - to.left, y: from.top - to.top, width: from.width },
        { x: 0, y: 0, width: to.width, duration: 0.75, ease: "expo.out", clearProps: "transform,width" },
        0,
      )
      .to(stage.current, { opacity: 0, y: -14, duration: LEAVING, ease: "power2.in" }, 0)
      .add(() => {
        flushSync(() => setShown(id));
        gsap.set(stage.current, { clearProps: "opacity,transform" });
        deal(document.getElementById(id)!);
        // Given a time, or it would wait for the pill to arrive.
      }, LEAVING);
  }

  function deal(panel: HTMLElement) {
    const timeline = motion.current!;
    timeline
      .fromTo(
        panel.querySelectorAll("[data-deal]"),
        { opacity: 0, y: 90, scale: 0.95, rotation: (i: number) => (i % 2 ? 1.6 : -1.6) },
        { opacity: 1, y: 0, scale: 1, rotation: 0, duration: 1.1, ease: "expo.out", stagger: 0.1, clearProps: "opacity,transform" },
        // Right now, while the pill is still on its way.
        timeline.time(),
      )
      .add(() => ScrollTrigger.refresh(true));
  }

  // A link to a project opens the tab it's in. Without any motion, since the browser is about to scroll there.
  // Returns the project if its tab was closed.
  const open = useRef((_hash: string): Element | null => null);
  useEffect(() => {
    open.current = (hash) => {
      const target = hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
      const panel = target?.closest<HTMLElement>("[role=tabpanel]");
      if (!panel || panel.id === shown || !stage.current!.contains(panel)) return null;
      motion.current?.revert();
      flushSync(() => {
        setActive(panel.id);
        setShown(panel.id);
      });
      return target;
    };
  });
  useEffect(() => {
    // When the page arrived, the browser couldn't scroll to a closed tab. After this render, because flushSync can't
    // run inside it.
    const arriving = setTimeout(() => open.current(location.hash)?.scrollIntoView({ behavior: "instant" }));
    const follow = (event: MouseEvent) => {
      const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[href*="#"]');
      if (link && link.pathname === location.pathname) open.current(link.hash);
    };
    document.addEventListener("click", follow);
    return () => {
      clearTimeout(arriving);
      document.removeEventListener("click", follow);
    };
  }, []);

  function onKeyDown(event: React.KeyboardEvent) {
    const step = STEPS[event.key];
    if (!step || event.ctrlKey || event.metaKey || event.altKey) return;
    event.preventDefault();
    const next = step(tabs.findIndex((t) => t.id === active), tabs.length);
    choose(tabs[next].id);
    list.current!.querySelectorAll<HTMLElement>("[role=tab]")[next].focus();
  }

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        {children}
        <div ref={list} role="tablist" aria-label={label} onKeyDown={onKeyDown} className="tab-list">
          {tabs.map(({ id, title }) => (
            <button
              key={id}
              type="button"
              role="tab"
              id={`${id}-tab`}
              aria-selected={id === active}
              aria-controls={id}
              tabIndex={id === active ? 0 : -1}
              onClick={() => choose(id)}
            >
              <span className="tab-pill" />
              <span className="tab-name">{title}</span>
            </button>
          ))}
        </div>
      </div>
      <div ref={stage} className="mt-8 md:mt-12">
        {tabs.map(({ id, panel }) => (
          <div key={id} id={id} role="tabpanel" aria-labelledby={`${id}-tab`} data-shown={id === shown} className="tab-panel scroll-mt-32">
            {panel}
          </div>
        ))}
      </div>
    </>
  );
}

const pill = (list: HTMLElement) => list.querySelector<HTMLElement>('[aria-selected="true"] .tab-pill')!;
