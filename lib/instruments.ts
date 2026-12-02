// The instruments, in one list: the generators' nav and the home page both
// read it, so neither can drop or reorder one on its own. `group` places each
// beside the rules it applies (lib/sections.ts).

export const instruments = [
  { href: "/event-series",    label: "Event Series",   group: "imagery" },
  { href: "/photo",           label: "Photo",          group: "imagery" },
  { href: "/growth",          label: "Growth",         group: "imagery" },
  { href: "/chaos",           label: "Chaos",          group: "imagery" },
  { href: "/asemic",          label: "Asemic",         group: "imagery" },
  { href: "/notion",          label: "Notion",         group: "imagery" },
  { href: "/summary",         label: "Summary",        group: "voice" },
  { href: "/text-highlight",  label: "Text Highlight", group: "voice" },
  { href: "/design-export",   label: "Token Export",   group: "foundations" },
] as const;
