import { profile } from "@/content/profile";
import { contactLinks } from "@/lib/content";

export function ContactLinks({ className = "" }: { className?: string }) {
  const links = contactLinks(profile);
  if (links.length === 0) return null;
  return (
    <ul className={`-mx-2 flex flex-wrap ${className}`}>
      {links.map((l) => (
        <li key={l.label}>
          <a href={l.href} className="link block px-2 py-2">
            {l.label}
          </a>
        </li>
      ))}
    </ul>
  );
}
