/** Frame around a recreated screen. It always says the data is made up. */
export function MockFrame({
  title,
  hint,
  down = false,
  bare = false,
  trayRef,
  children,
}: {
  title: string;
  /** What the visitor can do with it. */
  hint: string;
  /** Takes the colour out of the block behind the screen. */
  down?: boolean;
  /** The screen alone, for a place that already is a solid block. */
  bare?: boolean;
  trayRef?: React.Ref<HTMLDivElement>;
  children: React.ReactNode;
}) {
  return (
    <figure>
      <div
        ref={trayRef}
        role="group"
        aria-label={`${title}, recreated with made-up data`}
        data-tray={bare ? undefined : true}
        data-down={down}
        className={bare ? "" : "tray rounded-2xl p-2 sm:p-4 lg:p-6"}
      >
        <div data-calm className="@container overflow-hidden rounded-xl bg-paper text-[0.9375rem] leading-normal text-ink">
          {children}
        </div>
      </div>
      <figcaption className={`mt-4 w-fit max-w-[70ch] text-[0.9375rem] text-pretty ${bare ? "" : "veil text-soft"}`}>
        <strong className={`font-semibold ${bare ? "" : "text-ink"}`}>Recreated with made-up data.</strong> {hint}
      </figcaption>
    </figure>
  );
}
