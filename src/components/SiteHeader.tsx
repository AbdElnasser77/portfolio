import { profile } from "@/content/profile";

const SECTIONS = [
  { label: "Work", href: "/#work" },
  { label: "About", href: "/#about" },
  { label: "Contact", href: "/#contact" },
];

export function SiteHeader() {
  return (
    <header className="shell flex flex-wrap items-center justify-between gap-x-8 gap-y-1 py-5">
      <a href="/" className="heading py-2">
        {profile.name}
      </a>
      <nav aria-label="Main">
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
    </header>
  );
}
