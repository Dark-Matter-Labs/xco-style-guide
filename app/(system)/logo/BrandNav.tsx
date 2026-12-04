"use client";

import { useEffect } from "react";
import { X_COLOUR } from "@/lib/logo";

// The brand guide's contents, on the left. The link for the part of the page
// you are reading turns brick red (and its chapter with it), so you can always
// tell where you are.

type NavItem = { label: string; id: string; todo?: boolean; children?: NavItem[] };

const BRAND_NAV: NavItem[] = [
  {
    label: "Logo",
    id: "logo",
    children: [
      { label: "Lock up", id: "lockups" },
      { label: "Placements", id: "placements" },
      { label: "Partnerships", id: "partnerships" },
    ],
  },
  { label: "Typography", id: "typography" },
  { label: "Colours", id: "colours" },
  { label: "x as operator", id: "x-operator" },
  { label: "Patterns", id: "patterns" },
  { label: "Image treatment", id: "image-treatment", todo: true },
];

/** A section counts as current once its top passes this far down the window. */
const OFFSET = 160;

const CSS = `
.brand-nav a { transition: color 0.2s ease; }
.brand-nav a[data-active="true"] { color: ${X_COLOUR}; }
`;

function NavLink({ item, parent }: { item: NavItem; parent?: string }) {
  return (
    <a
      href={`#${item.id}`}
      data-nav-id={item.id}
      data-nav-parent={parent}
      className={`underline-offset-4 hover:underline whitespace-nowrap${item.todo ? " text-xco-ink-muted" : ""}`}
    >
      {item.label}
      {item.todo && <span className="font-mono text-xs"> [to come]</span>}
    </a>
  );
}

export function BrandNav({ className = "" }: { className?: string }) {
  useEffect(() => {
    const links = Array.from(document.querySelectorAll<HTMLAnchorElement>(".brand-nav [data-nav-id]"));
    const ids = links.map((a) => a.dataset.navId!);
    let frame = 0;
    const update = () => {
      frame = 0;
      let current: string | null = null;
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= OFFSET) current = id;
      }
      const parent = links.find((a) => a.dataset.navId === current)?.dataset.navParent;
      for (const a of links) {
        const on = a.dataset.navId === current || a.dataset.navId === parent;
        a.dataset.active = on ? "true" : "false";
        if (a.dataset.navId === current) a.setAttribute("aria-current", "location");
        else a.removeAttribute("aria-current");
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <nav aria-label="Brand guide contents" className={`brand-nav ${className}`}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <ul className="font-body text-[0.9375rem] leading-[1.7] text-xco-ink">
        {BRAND_NAV.map((item) => (
          <li key={item.id}>
            <NavLink item={item} />
            {item.children && (
              <ul className="pl-4 pb-1">
                {item.children.map((c) => (
                  <li key={c.id}>
                    <NavLink item={c} parent={item.id} />
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
