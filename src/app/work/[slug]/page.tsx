import type { Metadata } from "next";
import { Diagram } from "@/components/Diagram";
import { ProjectLinks, workPath } from "@/components/ProjectCard";
import { StatusTag } from "@/components/StatusTag";
import { Mock } from "@/components/mocks";
import { projects } from "@/content/projects";

type Props = { params: Promise<{ slug: string }> };

const studies = projects.filter((p) => p.caseStudy);

export const dynamicParams = false;

export function generateStaticParams() {
  return studies.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = studies.find((p) => p.slug === slug)!;
  return { title: project.name, description: project.summary };
}

export default async function WorkPage({ params }: Props) {
  const { slug } = await params;
  const index = studies.findIndex((p) => p.slug === slug);
  const project = studies[index];
  const study = project.caseStudy!;
  const next = studies[(index + 1) % studies.length];
  const [firstMock, ...moreMocks] = study.mocks ?? [];

  return (
    <article className="shell" style={{ "--tray": project.color } as React.CSSProperties}>
      <header className="veil mt-10 w-fit md:mt-20">
        <StatusTag status={project.status} />
        <h1 className="display mt-3 max-w-[18ch] wrap-anywhere text-[clamp(2.35rem,6vw,4.5rem)]">{project.name}</h1>
        <p className="mt-6 max-w-[56ch] text-lg text-soft md:text-xl md:leading-relaxed">{project.summary}</p>
        <div className="mt-4">
          <ProjectLinks project={project} caseLink={false} />
        </div>
      </header>

      <dl className="mt-10 grid gap-x-12 gap-y-5 rounded-xl bg-panel p-6 md:grid-cols-[1fr_1fr_1.4fr] md:p-8">
        <Fact term="My part">{project.role}</Fact>
        <Fact term="When">{project.year}</Fact>
        <Fact term="Built with">{project.stack.join(", ")}</Fact>
        {project.note && (
          <div className="md:col-span-3">
            <dt className="font-semibold">{project.status === "internal" ? "Why there’s no demo" : "Good to know"}</dt>
            <dd className="max-w-[70ch] text-soft">{project.note}</dd>
          </div>
        )}
      </dl>

      {project.image && !firstMock && (
        <img
          src={project.image.src}
          alt={project.image.alt}
          width={project.image.width}
          height={project.image.height}
          className="mt-12 h-auto w-full rounded-xl"
        />
      )}

      {firstMock && (
        <div className="mt-12">
          <Mock id={firstMock} />
        </div>
      )}

      <Part title="The problem">
        <div className="veil max-w-[64ch] space-y-4 text-lg">
          {study.problem.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </div>
      </Part>

      <Part title="What I built">
        <dl className="veil grid gap-x-12 gap-y-8 sm:grid-cols-2">
          {study.built.map((b) => (
            <div key={b.title}>
              <dt className="heading text-xl">{b.title}</dt>
              <dd className="mt-1.5 max-w-[48ch] text-soft">{b.text}</dd>
            </div>
          ))}
        </dl>
      </Part>

      {moreMocks.map((id) => (
        <div key={id} className="mt-16 md:mt-24">
          <Mock id={id} />
        </div>
      ))}

      {study.diagram && (
        <Part title="How it fits together">
          <Diagram diagram={study.diagram} />
        </Part>
      )}

      <Part title={study.hard.length > 1 ? "The hard parts" : "The hardest part"}>
        <div className="space-y-12">
          {study.hard.map((h) => (
            <div key={h.title}>
              <div className="veil max-w-[64ch]">
                <h3 className="heading text-2xl">{h.title}</h3>
                <p className="mt-3 text-soft">{h.problem}</p>
                <p className="mt-3">{h.solution}</p>
              </div>
              {h.mock && (
                <div className="mt-8">
                  <Mock id={h.mock} />
                </div>
              )}
            </div>
          ))}
        </div>
      </Part>

      {next.slug !== project.slug && (
        <p className="veil heading mt-24 w-fit text-2xl md:mt-32 md:text-3xl">
          Next:{" "}
          <a href={workPath(next)} className="link">
            {next.name}
          </a>
        </p>
      )}
    </article>
  );
}

function Fact({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="font-semibold">{term}</dt>
      <dd className="text-soft">{children}</dd>
    </div>
  );
}

function Part({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-16 grid gap-x-12 gap-y-6 md:mt-24 lg:grid-cols-[1fr_3fr]">
      <h2 data-motion="title" className="veil heading h-fit w-fit text-2xl md:text-3xl">
        {title}
      </h2>
      <div data-motion="rise" className="min-w-0">
        {children}
      </div>
    </section>
  );
}
