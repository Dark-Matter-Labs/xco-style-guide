"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/xco/Logo";
import { ModeSwitch } from "./ModeSwitch";

export interface NavLink {
  href: string;
  label: string;
}

export interface NavGroup {
  label: string;
  links: NavLink[];
}

interface SiteNavProps {
  register: string;
  /** A flat row of links. */
  links?: NavLink[];
  /** Or groups: the bar names the groups, and a second row lists the current group's pages. */
  groups?: NavGroup[];
}

const isActive = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);

function NavRow({ links, pathname, current, className = "flex" }: { links: NavLink[]; pathname: string; current?: (href: string) => boolean; className?: string }) {
  return (
    <div className={`${className} items-center gap-5 overflow-x-auto flex-1`}>
      {links.map(({ href, label }) => {
        const active = current ? current(href) : isActive(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            data-active={active}
            aria-current={active && isActive(pathname, href) ? "page" : undefined}
            className="doc-navlink font-mono text-[11px] leading-none uppercase text-xco-ink-muted hover:text-xco-ink"
            style={{ letterSpacing: "0.08em" }}
          >
            {label}
          </Link>
        );
      })}
    </div>
  );
}

// Sticky hairline bar. The active section is marked server-side, so it is
// correct before any JS runs.
export function SiteNav({ links = [], groups, register }: SiteNavProps) {
  const pathname = usePathname();
  const group = groups?.find((g) => g.links.some((l) => isActive(pathname, l.href)));
  const groupLinks = (groups ?? []).map((g) => ({ href: g.links[0].href, label: g.label }));
  const isCurrentGroup = (href: string) => groups?.find((g) => g.links[0].href === href) === group;

  return (
    <nav className="doc-nav" aria-label="Site">
      <div className="doc-wrap h-14 flex items-center gap-8">
        {/* h-11: a 44px target. The mark is 15px tall, so without this the link
            was a thin strip — under the guide's own 44px minimum. */}
        <Link href="/" className="shrink-0 flex items-center gap-2.5 h-11 group" aria-label="xCO home">
          {/* The drawn mark, not the name set in a font — the logo page's own
              rule. Set type leaves the x→C→O spacing to the typeface. */}
          <Logo inline height={15} color="currentColor" className="text-xco-ink" />
          <span className="doc-label !text-[9px]">{register}</span>
        </Link>

        {groups ? (
          // The groups sit in the bar from md up; below that they get a row of their own.
          <>
            <NavRow className="hidden md:flex" pathname={pathname} links={groupLinks} current={isCurrentGroup} />
            <div className="flex-1 md:hidden" />
          </>
        ) : (
          <NavRow links={links} pathname={pathname} />
        )}

        <ModeSwitch />
      </div>
      {groups && (
        <div className="doc-wrap h-10 flex md:hidden items-center" style={{ borderTop: "1px solid var(--rule)" }}>
          <NavRow pathname={pathname} links={groupLinks} current={isCurrentGroup} />
        </div>
      )}
      {group && (
        <div className="doc-wrap h-10 flex items-center" style={{ borderTop: "1px solid var(--rule)" }}>
          <span className="sr-only">{group.label}:</span>
          <NavRow links={group.links} pathname={pathname} />
        </div>
      )}
    </nav>
  );
}
