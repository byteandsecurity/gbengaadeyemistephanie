import { Container, Section } from "@/components/layout";
import { getWorksProjects } from "@/lib/works";
import { WorksCatalog } from "@/components/WorksCatalog";

export const dynamic = "force-dynamic";

export default async function WorksPage() {
    const projects = await getWorksProjects();

    return (
        <div className="bg-paper text-ink transition-colors duration-300">
            <Container className="pb-10 pt-10 sm:pb-14 sm:pt-16">
                <div className="max-w-3xl">
                    <p className="font-display text-xs font-semibold uppercase tracking-wider text-emerald-deep dark:text-emerald-light">
                        Portfolio Archive
                    </p>
                    <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-ink sm:text-6xl">
                        Works &amp; Case Studies
                    </h1>
                    <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
                        Full-stack applications, security &amp; GRC engines, and foundational builds across software engineering and governance.
                    </p>
                </div>
            </Container>

            <Section title="Project Directory">
                <WorksCatalog projects={projects} />
            </Section>
        </div>
    );
}