import { SiteNav, ReadingProgress, Grain, type NavLink } from "@/components/doc";

const sections: NavLink[] = [
  { href: "/logo", label: "Brand Guide" },
  { href: "/brand-architecture", label: "Brands" },
  { href: "/typography", label: "Type" },
  { href: "/colour", label: "Colour" },
  { href: "/grid", label: "Grid" },
  { href: "/diagrams", label: "Diagrams" },
  { href: "/ascii", label: "ASCII" },
  { href: "/tone", label: "Tone" },
  { href: "/components", label: "Components" },
  { href: "/grammar", label: "Grammar" },
  { href: "/accessibility", label: "Access" },
  { href: "/craft", label: "AI" },
  { href: "/changes", label: "Changes" },
];

export default function SystemLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen">
      <Grain />
      <ReadingProgress />
      <SiteNav links={sections} register="system" />
      <main id="main" tabIndex={-1}>{children}</main>
    </div>
  );
}
