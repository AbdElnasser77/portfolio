/** Frame around a recreated screen. It always says the data is made up. */
export function MockFrame({
  title,
  hint,
  children,
}: {
  title: string;
  /** What the visitor can do with it. */
  hint: string;
  children: React.ReactNode;
}) {
  return (
    <figure>
      <div role="group" aria-label={`${title}, recreated with made-up data`} className="rounded-2xl bg-panel p-2 sm:p-4 lg:p-6">
        <div className="overflow-hidden rounded-xl bg-paper text-[0.9375rem] leading-normal shadow-[0_2px_24px_rgb(14_20_32/0.12)]">
          {children}
        </div>
      </div>
      <figcaption className="mt-4 max-w-[70ch] text-[0.9375rem] text-soft">
        <strong className="font-semibold text-ink">Recreated with made-up data.</strong> {hint}
      </figcaption>
    </figure>
  );
}
