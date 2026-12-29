"use client";

import { useEffect, useRef, useState } from "react";
import { away, pile, placeOf, pose } from "@/lib/carousel";
import { mayMove } from "@/lib/motion";
import { shuffled } from "@/lib/shuffle";
import { emit } from "@/lib/smoke/signals";

export interface Slide {
  id: string;
  name: string;
  color: string;
  card: React.ReactNode;
}

/** A shuffle: the cards come together, the pile turns once, and they are dealt again. */
const GATHER_MS = 340;
const TURN_MS = 240;
/** A shorter move than this, in pixels, is a press and not a swipe. */
const SWIPE_FROM = 6;

/** A hand of solid cards. Swipe it, press a card or a colour, use the arrows, or shuffle it. Its title goes inside. */
export function Carousel({ label, slides, children }: { label: string; slides: Slide[]; children: React.ReactNode }) {
  const count = slides.length;
  // Which slide lies in each place of the ring. The page keeps its own order, so nothing jumps for a screen reader.
  const [order, setOrder] = useState(() => slides.map((_, i) => i));
  // The place at the front. It can pass the ends, since the ring has none. The middle one starts there.
  const [front, setFront] = useState(Math.floor(count / 2));
  const [pull, setPull] = useState(0);
  const [swiping, setSwiping] = useState(false);
  const [shuffling, setShuffling] = useState<0 | 1 | 2>(0);
  const [news, setNews] = useState("");
  // The cards wait in one pile while nobody sees them, and are dealt as they come into view.
  const [piled, setPiled] = useState(false);
  const stage = useRef<HTMLUListElement>(null);
  const swipe = useRef<{ x: number; at: number; width: number; moved: boolean } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    if (!mayMove()) return;
    const watcher = new IntersectionObserver(([entry]) => setPiled(!entry.isIntersecting), { rootMargin: "0px 0px -15%" });
    watcher.observe(stage.current!);
    return () => watcher.disconnect();
  }, []);

  const nameAt = (n: number, places = order) => slides[places[placeOf(n, count)]].name;

  function goTo(next: number) {
    setFront(next);
    setNews(`${nameAt(next)}, ${placeOf(next, count) + 1} of ${count}`);
  }

  // Links to a card, such as the ones under a skill, also bring it to the front.
  const show = useRef((_id: string) => {});
  useEffect(() => {
    show.current = (id) => {
      const place = order.findIndex((slide) => slides[slide].id === id);
      if (place >= 0) setFront((now) => now + Math.round(away(place, now, count)));
    };
  });
  useEffect(() => {
    show.current(location.hash.slice(1));
    const follow = (event: MouseEvent) => {
      const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[href*="#"]');
      if (link) show.current(link.hash.slice(1));
    };
    document.addEventListener("click", follow);
    return () => document.removeEventListener("click", follow);
  }, []);

  function shuffle() {
    if (shuffling) return;
    // Counted from the front, so the front card always changes.
    const next = shuffled(order.map((_, i) => order[placeOf(front + i, count)]));
    const deal = () => {
      setOrder(next);
      setFront(0);
      setShuffling(0);
      setNews(`Shuffled. ${nameAt(0, next)}, 1 of ${count}`);
    };
    if (!mayMove()) return deal();
    setShuffling(1);
    timer.current = setTimeout(() => {
      setShuffling(2);
      const box = stage.current!.getBoundingClientRect();
      const middle = { x: box.left + box.width / 2, y: box.top + box.height / 2 };
      emit({ place: () => middle, seconds: 0.3, density: 9, rise: 0.3, radius: 0.16 });
      timer.current = setTimeout(deal, TURN_MS);
    }, GATHER_MS);
  }

  function start(event: React.PointerEvent) {
    if (event.button !== 0 || shuffling) return;
    const width = stage.current!.firstElementChild!.clientWidth;
    swipe.current = { x: event.clientX, at: event.timeStamp, width, moved: false };
  }

  function move(event: React.PointerEvent<HTMLElement>) {
    const s = swipe.current;
    if (!s || !event.buttons) return;
    const by = event.clientX - s.x;
    if (!s.moved) {
      if (Math.abs(by) < SWIPE_FROM) return;
      s.moved = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      setSwiping(true);
    }
    setPull(-by / (s.width * 0.54));
  }

  function release(event: React.PointerEvent) {
    const s = swipe.current;
    if (!s?.moved) return;
    // After the click that ends a swipe. Some browsers send none, and the next real one must work.
    setTimeout(() => (swipe.current = null));
    setSwiping(false);
    setPull(0);
    if (event.type === "pointercancel") return;
    // A quick, short swipe still turns one card.
    const by = -(event.clientX - s.x) / (s.width * 0.54);
    const quick = Math.abs(by) > 0.1 && event.timeStamp - s.at < 300;
    const steps = quick && Math.abs(by) < 1 ? Math.sign(by) : Math.round(by);
    if (steps) goTo(front + steps);
  }

  function press(event: React.MouseEvent) {
    const s = swipe.current;
    swipe.current = null;
    if (s?.moved) {
      // The end of a swipe isn't a press.
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    const card = event.target instanceof Element && event.target.closest<HTMLElement>("[data-slide]");
    if (!card || shuffling) return;
    const steps = Math.round(away(order.indexOf(Number(card.dataset.slide)), front, count));
    if (steps === 0) return;
    event.preventDefault();
    goTo(front + steps);
  }

  return (
    <div role="group" aria-roledescription="carousel" aria-label={label} className="flex flex-wrap items-end justify-between gap-x-10">
      {children}
      {count > 1 && (
        <div className="fan-controls flex flex-wrap items-center justify-center gap-x-6 gap-y-4 max-md:order-last max-md:mt-10 max-md:basis-full">
          <div className="flex items-center gap-3">
            <Arrow label="Previous website" onClick={() => goTo(front - 1)} path="M12.5 4 6.500 10l6 6" />
            <ul className="flex items-center gap-1.5">
              {order.map((slide, place) => {
                const { id, name, color } = slides[slide];
                return (
                  <li key={id}>
                    <button
                      type="button"
                      aria-label={name}
                      title={name}
                      aria-current={place === placeOf(front, count)}
                      onClick={() => goTo(front + Math.round(away(place, front, count)))}
                      className="block h-7 w-7 cursor-pointer rounded-md border border-ink forced-color-adjust-none transition-[width] duration-200 aria-[current=true]:w-12"
                      style={{ background: color }}
                    />
                  </li>
                );
              })}
            </ul>
            <Arrow label="Next website" onClick={() => goTo(front + 1)} path="m7.500 4 6 6-6 6" />
          </div>
          <button
            type="button"
            onClick={shuffle}
            className="flex min-h-12 cursor-pointer items-center gap-2.5 rounded-full border border-ink bg-ink px-6 text-lg font-semibold text-paper hover:bg-paper hover:text-ink"
          >
            <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M2 5.5h2.7c1.6 0 2.9.8 3.8 2.1l2.900 4.700c.9 1.3 2.2 2.2 3.8 2.2H18M2 14.5h2.700c1.600 0 2.900-.8 3.800-2.200M11.500 7.700c.9-1.300 2.100-2.200 3.700-2.200H18M15.500 3l2.500 2.500L15.500 8M15.500 12l2.500 2.500-2.500 2.500" />
            </svg>
            Shuffle
          </button>
        </div>
      )}
      <ul
        ref={stage}
        className="fan"
        data-swiping={swiping}
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={release}
        onPointerCancel={release}
        onClickCapture={press}
        onDragStart={(e) => e.preventDefault()}
      >
        {slides.map((slide, i) => {
          const offset = away(order.indexOf(i), front + pull, count);
          const { x, y, turn, scale, opacity, layer } = shuffling || piled ? pile(offset, shuffling || 1) : pose(offset, count);
          return (
            <li
              key={slide.id}
              data-slide={i}
              data-front={Math.abs(offset) < 0.5}
              onFocus={(e) => {
                // Only from the keyboard. A press is handled above, and must not open a link on a card further back.
                if (!e.target.matches(":focus-visible")) return;
                const steps = Math.round(away(order.indexOf(i), front, count));
                if (steps) goTo(front + steps);
              }}
              style={{ transform: `translate(${x}%, ${y}%) rotate(${turn}deg) scale(${scale})`, opacity, zIndex: layer }}
            >
              {slide.card}
            </li>
          );
        })}
      </ul>
      <p role="status" className="sr-only">
        {news}
      </p>
    </div>
  );
}

function Arrow({ label, onClick, path }: { label: string; onClick: () => void; path: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid size-12 cursor-pointer place-items-center rounded-full border border-ink bg-paper hover:bg-ink hover:text-paper"
    >
      <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={path} />
      </svg>
    </button>
  );
}
