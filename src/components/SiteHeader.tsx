import { SmokeSwitch } from "@/components/SmokeSwitch";
import { profile } from "@/content/profile";

const SECTIONS = [
  { label: "Projects", href: "/#work" },
  { label: "Experience", href: "/#experience" },
  { label: "About", href: "/#about" },
  { label: "Contact", href: "/#contact" },
];

/** The opening's large "Hello, I am …" ends with the name landing here. See Opening.tsx. */
export function SiteHeader() {
  return (
    // On a phone, the veils reach past the edge of the window.
    <header className="overflow-x-clip">
      <div className="shell flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-5">
        <a href="/" className="veil heading py-2">
          <span data-name>{profile.name}</span>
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
