import { AppPanel } from "@/components/AppPanel";
import { Carousel } from "@/components/Carousel";
import { ContactLinks } from "@/components/ContactLinks";
import { Experience } from "@/components/Experience";
import { ProjectCard } from "@/components/ProjectCard";
import { Skills } from "@/components/Skills";
import { Tabs } from "@/components/Tabs";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { GROUPS, TABS, projectsUsing } from "@/lib/content";

const [appsTab, websitesTab, ownTab] = TABS.map((tab) => ({
  ...tab,
  groups: tab.groups.map((id) => ({ ...GROUPS.find((g) => g.id === id)!, projects: projects.filter((p) => p.group === id) })),
}));
const [apps] = appsTab.groups;
const [websites] = websitesTab.groups;

const skills = profile.skills.map(({ group, items }) => ({
  group,
  items: items.map((name) => ({
    name,
    usedIn: projectsUsing(name, projects).map(({ slug, name, color }) => ({ slug, name, color })),
  })),
}));

/** When a tab holds just this group, the tab already shows its title. */
function GroupTitle({ title, text, onTab = false }: { title: string; text: string; onTab?: boolean }) {
  return (
    <div className="veil w-fit">
      <h3 className={`heading text-3xl md:text-4xl ${onTab ? "tab-title" : ""}`}>{title}</h3>
      <p className="mt-1 text-lg text-soft">{text}</p>
    </div>
  );
}

export default function Home() {
  return (
    <>
      {/* With the header above it, as tall as the window. The room beside and below the words belongs to the smoke. */}
      <section data-plume className="shell flex min-h-[calc(100svh-8.5rem)] flex-col pb-32 pt-14 md:min-h-[calc(100svh-4.5rem)] md:justify-center md:pt-0">
        {/* One block that moves together, or the veil of one part would cover the words of the other. */}
        <div data-motion="drift">
          <h1 className="veil-ink display w-fit wrap-anywhere text-[clamp(1.75rem,9.2vw,7rem)]">
            <span aria-hidden="true" data-words={profile.headline} />
            <span data-headline>{profile.headline}</span>
          </h1>
          <div className="opening-late veil mt-8 w-fit md:mt-10">
            <p className="max-w-[54ch] text-lg text-soft md:text-xl md:leading-relaxed">{profile.intro}</p>
            <ContactLinks className="mt-5 text-lg" />
          </div>
        </div>
      </section>

      <section id="work" aria-labelledby="work-title" className="opening-late shell scroll-mt-6">
        <Tabs
          label="Kinds of projects"
          tabs={[
            {
              id: appsTab.id,
              title: appsTab.title,
              panel: (
                <>
                  <GroupTitle {...apps} onTab />
                  <div className="mt-6 space-y-5 md:mt-8 md:space-y-8">
                    {apps.projects.map((p) => (
                      <div key={p.slug} data-deal>
                        <AppPanel project={p} />
                      </div>
                    ))}
                  </div>
                </>
              ),
            },
            {
              id: websitesTab.id,
              title: websitesTab.title,
              panel: (
                <div data-deal>
                  <Carousel
                    label={websites.title}
                    slides={websites.projects.map((p) => ({ id: p.slug, name: p.name, color: p.color, card: <ProjectCard project={p} /> }))}
                  >
                    <GroupTitle {...websites} onTab />
                  </Carousel>
                </div>
              ),
            },
            {
              id: ownTab.id,
              title: ownTab.title,
              panel: (
                <div className="grid gap-x-8 gap-y-20 lg:grid-cols-[1fr_2fr]">
                  {ownTab.groups.map((g) => (
                    <div key={g.id} className="flex flex-col">
                      <GroupTitle title={g.title} text={g.text} />
                      <ul className={`mt-6 grid grow gap-5 md:mt-8 md:gap-8 ${g.projects.length > 1 ? "md:grid-cols-2" : ""}`}>
                        {g.projects.map((p) => (
                          <li key={p.slug} data-deal className="break-inside-avoid">
                            <ProjectCard project={p} />
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              ),
            },
          ]}
        >
          <h2 id="work-title" data-motion="title" className="veil display w-fit text-4xl md:text-6xl">
            Projects
          </h2>
        </Tabs>
      </section>

      <section id="experience" aria-labelledby="experience-title" className="opening-late shell mt-28 md:mt-40">
        <h2 id="experience-title" data-motion="title" className="veil display w-fit text-4xl md:text-6xl">
          Experience
        </h2>
        <Experience />
      </section>

      <section id="about" aria-labelledby="about-title" className="opening-late shell mt-28 md:mt-40">
        <div className="grid gap-x-12 gap-y-12 md:grid-cols-[7fr_5fr]">
          <div className="veil h-fit">
            <h2 id="about-title" data-motion="title" className="heading text-3xl md:text-4xl">
              About me
            </h2>
            <div className="mt-6 max-w-[60ch] space-y-4 text-lg">
              {profile.about.map((text) => (
                <p key={text} data-motion="rise">
                  {text}
                </p>
              ))}
            </div>
          </div>
          <div className="veil h-fit md:pt-2">
            <p data-motion="rise" className="heading text-2xl">
              {profile.mainly}
            </p>
            <div data-motion="rise">
              <Skills groups={skills} openAtFirst={{ "Back end": "Node.js" }} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
