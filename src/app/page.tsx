import { AppPanel } from "@/components/AppPanel";
import { Carousel } from "@/components/Carousel";
import { ContactLinks } from "@/components/ContactLinks";
import { Experience } from "@/components/Experience";
import { ProjectCard } from "@/components/ProjectCard";
import { Skills } from "@/components/Skills";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { GROUPS, projectsUsing } from "@/lib/content";

const [apps, websites, ...others] = GROUPS.map((group) => ({ ...group, projects: projects.filter((p) => p.group === group.id) }));

const skills = profile.skills.map(({ group, items }) => ({
  group,
  items: items.map((name) => ({
    name,
    usedIn: projectsUsing(name, projects).map(({ slug, name, color }) => ({ slug, name, color })),
  })),
}));

function GroupTitle({ title, text, className = "" }: { title: string; text: string; className?: string }) {
  return (
    <div className={`veil w-fit ${className}`}>
      <h3 className="heading text-3xl md:text-4xl">{title}</h3>
      <p className="mt-1 text-lg text-soft">{text}</p>
    </div>
  );
}

export default function Home() {
  return (
    <>
      <section className="shell pb-24 pt-10 md:pb-40 md:pt-24">
        <h1 data-wisp className="opening-headline veil-ink display w-fit wrap-anywhere text-[clamp(1.75rem,9.2vw,7rem)]">
          <span aria-hidden="true" data-words={profile.headline} />
          {profile.headline}
        </h1>
        <div className="opening-late veil mt-8 w-fit md:mt-10">
          <p className="max-w-[54ch] text-lg text-soft md:text-xl md:leading-relaxed">{profile.intro}</p>
          <ContactLinks className="mt-5 text-lg" />
        </div>
      </section>

      <section id="work" aria-labelledby="work-title" className="opening-late shell space-y-24 md:space-y-36">
        <div>
          <h2 id="work-title" className="veil display w-fit text-4xl md:text-6xl">
            Projects
          </h2>
          <GroupTitle className="mt-10 md:mt-14" {...apps} />
          <div className="mt-6 space-y-5 md:mt-8 md:space-y-8">
            {apps.projects.map((p) => (
              <AppPanel key={p.slug} project={p} />
            ))}
          </div>
        </div>

        <div>
          <Carousel
            label={websites.title}
            slides={websites.projects.map((p) => ({ id: p.slug, name: p.name, color: p.color, card: <ProjectCard project={p} /> }))}
          >
            <GroupTitle {...websites} />
          </Carousel>
        </div>

        <div className="grid gap-x-8 gap-y-24 lg:grid-cols-[2fr_1fr]">
          {others.map((group) => (
            <div key={group.id} className="flex flex-col">
              <GroupTitle {...group} />
              <ul className={`mt-6 grid grow gap-5 md:mt-8 md:gap-8 ${group.projects.length > 1 ? "md:grid-cols-2" : ""}`}>
                {group.projects.map((p) => (
                  <li key={p.slug} className="break-inside-avoid">
                    <ProjectCard project={p} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section id="experience" aria-labelledby="experience-title" className="opening-late shell mt-28 md:mt-40">
        <h2 id="experience-title" className="veil display w-fit text-4xl md:text-6xl">
          Experience
        </h2>
        <Experience />
      </section>

      <section id="about" aria-labelledby="about-title" className="opening-late shell mt-28 md:mt-40">
        <div className="grid gap-x-12 gap-y-12 md:grid-cols-[7fr_5fr]">
          <div className="veil h-fit">
            <h2 id="about-title" className="heading text-3xl md:text-4xl">
              About me
            </h2>
            <div className="mt-6 max-w-[60ch] space-y-4 text-lg">
              {profile.about.map((text) => (
                <p key={text}>{text}</p>
              ))}
            </div>
          </div>
          <div className="veil h-fit md:pt-2">
            <p className="heading text-2xl">{profile.mainly}</p>
            <Skills groups={skills} openAtFirst={{ "Back end": "Node.js" }} />
          </div>
        </div>
      </section>
    </>
  );
}
