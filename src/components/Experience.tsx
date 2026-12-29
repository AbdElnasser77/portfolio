import { profile } from "@/content/profile";
import { months, period } from "@/lib/content";

/** Jobs and studies. The bars share one line of time, so it shows what happened side by side. */
export function Experience() {
  // The site is static, so "now" is the day it was built.
  const now = new Date().toISOString().slice(0, 7);
  const first = Math.min(...profile.experience.map((e) => months(e.from)));
  const all = months(now) - first;
  const share = (n: number) => `${(n / all) * 100}%`;

  return (
    <ol className="mt-10 space-y-12 md:mt-14 md:space-y-16">
      {profile.experience.map((e) => (
        <li key={e.role + e.from} className="grid gap-x-12 gap-y-4 md:grid-cols-[5fr_7fr]">
          <div className="veil h-fit">
            <p data-motion="rise" className="heading text-xl md:text-2xl">{period(e.from, e.to)}</p>
            <div aria-hidden="true" className="mt-3 h-4 rounded-full bg-line">
              <div
                data-motion="bar"
                className="h-full min-w-4 rounded-full bg-ink"
                style={{ marginLeft: share(months(e.from) - first), width: share(months(e.to ?? now) - months(e.from)) }}
              />
            </div>
          </div>
          <div className="veil h-fit">
            <h3 data-motion="rise" className="heading text-2xl md:text-3xl">
              {e.role}
            </h3>
            <p data-motion="rise" className="mt-1 text-lg text-soft">{e.place}</p>
            {e.text.length > 0 && (
              <ul data-motion="rise" className="mt-4 max-w-[62ch] list-disc space-y-2 pl-5 marker:text-soft">
                {e.text.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
