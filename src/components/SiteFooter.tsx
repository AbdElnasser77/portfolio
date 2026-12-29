import { ContactLinks } from "@/components/ContactLinks";
import { profile } from "@/content/profile";

/** Solid and calm: no smoke rises here, and none shows through. */
export function SiteFooter() {
  return (
    <footer id="contact" data-calm className="opening-late mt-28 border-t border-line bg-paper md:mt-40">
      <div className="shell grid gap-6 py-16 md:grid-cols-[1fr_auto] md:items-baseline-last md:py-20">
        <div>
          <h2 data-motion="title" className="heading text-3xl md:text-5xl">Hiring? Get in touch.</h2>
          <p className="mt-3 max-w-[46ch] text-soft">
            I’m looking for a team to join. Ask me about any of these projects.
          </p>
        </div>
        <ContactLinks className="text-lg" />
        <p className="text-sm text-soft">
          {profile.name}, {profile.role.toLowerCase()}
        </p>
      </div>
    </footer>
  );
}
