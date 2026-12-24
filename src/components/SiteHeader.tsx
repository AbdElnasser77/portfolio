import { SmokeSwitch } from "@/components/SmokeSwitch";
import { profile } from "@/content/profile";

const SECTIONS = [
  { label: "Projects", href: "/#work" },
  { label: "Experience", href: "/#experience" },
  { label: "About", href: "/#about" },
  { label: "Contact", href: "/#contact" },
];

/** The name opens the site as "Hello, I am …" in large letters, then takes its place here. See Opening.tsx. */
export function SiteHeader() {
  return (
    // As wide as the window, so what it clips during the opening is never seen being cut.
    <header className="overflow-x-clip">
      <div className="shell flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-5">
        <a href="/" className="opening-name veil heading py-2">
          <span aria-hidden="true" className="opening-only opening-hello">
            Hello,
          </span>
          <span aria-hidden="true" className="opening-only opening-i-am">
            I am
          </span>
          <span className="opening-me">
            {profile.name}
            <span aria-hidden="true" className="opening-only">
              .
            </span>
          </span>
        </a>
        <div className="opening-late veil md:ml-auto">
          <SmokeSwitch />
        </div>
        <nav aria-label="Main" className="opening-late veil max-md:basis-full">
          <ul className="-mx-2 flex flex-wrap">
            {SECTIONS.map((s) => (
              <li key={s.href}>
                <a href={s.href} className="link block px-2 py-2">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
