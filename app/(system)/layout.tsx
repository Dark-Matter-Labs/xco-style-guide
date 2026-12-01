import { SiteNav, ReadingProgress, Grain } from "@/components/doc";
import { sectionGroups } from "@/lib/sections";

const groups = sectionGroups.map((g) => ({
  label: g.label,
  links: g.sections.map(({ href, label }) => ({ href, label })),
}));

export default function SystemLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen">
      <Grain />
      <ReadingProgress />
      <SiteNav groups={groups} register="system" />
      <main id="main" tabIndex={-1}>{children}</main>
    </div>
  );
}
