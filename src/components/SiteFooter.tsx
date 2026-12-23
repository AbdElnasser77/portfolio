import { ContactLinks } from "@/components/ContactLinks";
import { profile } from "@/content/profile";

export function SiteFooter() {
  return (
    <footer id="contact" className="mt-28 bg-panel md:mt-40">
      <div className="shell grid gap-6 py-16 md:grid-cols-[1fr_auto] md:items-end md:py-20">
        <div>
          <h2 className="heading text-3xl md:text-4xl">Hiring? Get in touch.</h2>
          <p className="mt-3 max-w-[46ch] text-soft">
            Ask me about any of these projects, or how I’d approach yours.
          </p>
        </div>
        <ContactLinks className="text-lg" />
        <p className="text-sm text-soft md:col-span-2">
          {profile.name}, {profile.role.toLowerCase()}
        </p>
      </div>
    </footer>
  );
}
