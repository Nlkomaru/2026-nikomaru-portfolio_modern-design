import { createFileRoute } from "@tanstack/react-router";
import { copy } from "@/features/portfolio/copy";
import { PageHeading, ProjectCard } from "@/features/portfolio/page-elements";
import { getProjects } from "@/features/projects/server-fns";

export const Route = createFileRoute("/projects/")({
  loaderDeps: ({ search }) => ({ locale: search.lang ?? "ja" }),
  loader: async ({ deps: { locale } }) => ({
    locale,
    projects: await getProjects({ data: { locale } }),
  }),
  head: ({ loaderData }) => {
    const strings = copy[loaderData?.locale ?? "ja"];
    return {
      meta: [
        { title: `${strings.work} | Nikomaru` },
        { name: "description", content: strings.workIntro },
      ],
    };
  },
  component: ProjectsPage,
});

function ProjectsPage() {
  const { locale, projects } = Route.useLoaderData();
  const strings = copy[locale];

  return (
    <div className="site-width pb-15 sm:pb-22">
      <PageHeading title={strings.work}>{strings.workIntro}</PageHeading>
      <div className="mt-8 grid gap-x-8 gap-y-10 sm:grid-cols-2 sm:gap-y-13 lg:mt-10 lg:gap-y-15">
        {projects.map((project) => (
          <ProjectCard project={project} key={project.slug} />
        ))}
      </div>
    </div>
  );
}
