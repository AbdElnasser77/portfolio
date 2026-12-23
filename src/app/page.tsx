import { ContactLinks } from "@/components/ContactLinks";
import { CardEntry, SplitEntry, WideEntry } from "@/components/ProjectEntry";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";

const wide = projects.filter((p) => p.mock);
const live = projects.filter((p) => p.status === "live" && !p.mock);
const soon = projects.filter((p) => p.status === "soon" && !p.mock);
const others = projects.filter((p) => !p.mock && p.status !== "live" && p.status !== "soon");

export default function Home() {
  return (
    <>
      <section className="shell pb-20 pt-10 md:pb-28 md:pt-20">
        <h1 className="display max-w-[17ch] wrap-anywhere text-[clamp(2.35rem,6.6vw,5.25rem)]">{profile.headline}</h1>
        <p className="mt-7 max-w-[54ch] text-lg text-soft md:text-xl md:leading-relaxed">{profile.intro}</p>
        <ContactLinks className="mt-5 text-lg" />
      </section>

      <section id="work" aria-labelledby="work-title" className="shell">
        <h2 id="work-title" className="sr-only">
          Work
        </h2>
        <div className="space-y-24 md:space-y-36">
          {wide.map((p) => (
            <WideEntry key={p.slug} project={p} />
          ))}
          {live.map((p) => (
            <SplitEntry key={p.slug} project={p} />
          ))}
          {soon.length > 0 && (
            <div className="grid gap-x-10 gap-y-16 md:grid-cols-2 lg:grid-cols-3">
              {soon.map((p) => (
                <CardEntry key={p.slug} project={p} />
              ))}
            </div>
          )}
          {others.length > 0 && (
            <div className="grid gap-x-12 gap-y-16 md:grid-cols-2">
              {others.map((p) => (
                <CardEntry key={p.slug} project={p} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section id="about" aria-labelledby="about-title" className="shell mt-28 md:mt-40">
        <div className="grid gap-x-12 gap-y-12 md:grid-cols-[7fr_5fr]">
          <div>
            <h2 id="about-title" className="heading text-3xl md:text-4xl">
              About me
            </h2>
            <div className="mt-6 max-w-[60ch] space-y-4 text-lg">
              {profile.about.map((text) => (
                <p key={text}>{text}</p>
              ))}
            </div>
          </div>
          <dl className="space-y-6 md:pt-2">
            {profile.skills.map((s) => (
              <div key={s.group}>
                <dt className="font-semibold">{s.group}</dt>
                <dd className="text-soft">{s.items.join(", ")}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}
