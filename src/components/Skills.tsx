"use client";

import { Fragment, useId, useState } from "react";
import { puff } from "@/lib/smoke/signals";

export interface SkillGroup {
  group: string;
  items: { name: string; usedIn: { slug: string; name: string; color: string }[] }[];
}

/** Press a skill to see which projects use it. Skills no project lists are plain text. */
export function Skills({ groups, openAtFirst }: { groups: SkillGroup[]; openAtFirst: Record<string, string | null> }) {
  const id = useId();
  // One per group, so pressing a skill never moves the words above it.
  const [open, setOpen] = useState(openAtFirst);

  function press(button: HTMLButtonElement, group: string, skill: string) {
    const opens = open[group] !== skill;
    setOpen({ ...open, [group]: opens ? skill : null });
    const box = button.getBoundingClientRect();
    if (opens) puff(box.left + box.width / 2, box.top);
  }

  return (
    <dl className="mt-6 space-y-6">
      {groups.map(({ group, items }, g) => {
        const chosen = items.find((s) => s.name === open[group]);
        const panel = `${id}-${g}`;
        return (
          <div key={group}>
            <dt className="font-semibold">{group}</dt>
            <dd className="text-soft">
              {items.map(({ name, usedIn }, i) => {
                const comma = i < items.length - 1 ? ", " : "";
                if (usedIn.length === 0) return <Fragment key={name}>{name + comma}</Fragment>;
                return (
                  <Fragment key={name}>
                    <button
                      type="button"
                      aria-expanded={open[group] === name}
                      aria-controls={panel}
                      onClick={(e) => press(e.currentTarget, group, name)}
                      className="min-h-8 cursor-pointer underline decoration-dotted decoration-1 underline-offset-[0.3em] hover:text-ink aria-expanded:text-ink aria-expanded:decoration-solid"
                    >
                      {name}
                    </button>
                    {comma}
                  </Fragment>
                );
              })}
            </dd>
            <dd id={panel} hidden={!chosen} className="mt-1 flex flex-wrap items-center gap-x-4 text-[0.9375rem]">
              {chosen && (
                <>
                  <span>Used in</span>
                  {chosen.usedIn.map((p) => (
                    <a key={p.slug} href={`#${p.slug}`} className="inline-flex min-h-8 items-center gap-1.5">
                      <span aria-hidden="true" className="size-3 rounded-xs" style={{ background: p.color }} />
                      <span className="link">{p.name}</span>
                    </a>
                  ))}
                </>
              )}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
