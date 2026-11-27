// path: lib/services/site-pages.ts
import type { SitePage, SiteSection } from "@/types/sites";

/** Placeholder cap. Real per-plan limits are set in lib/services/plans.ts later. */
export const MAX_PAGES = 10;

const RESERVED_SLUGS = ["admin", "api", "auth", "dashboard", "login", "signup", "_next"];

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

export function uniqueSlug(base: string, taken: string[]): string {
  let root = slugify(base) || "page";
  if (RESERVED_SLUGS.includes(root)) root = `${root}-page`;
  if (!taken.includes(root)) return root;
  let n = 2;
  while (taken.includes(`${root}-${n}`)) n += 1;
  return `${root}-${n}`;
}

export function createPage(title: string, taken: string[], sections: SiteSection[] = [], preferredSlug?: string): SitePage {
  const cleanTitle = title.trim().slice(0, 40) || "New page";
  return { slug: uniqueSlug(preferredSlug || cleanTitle, taken), title: cleanTitle, sections };
}

export function findPage(pages: SitePage[], slug: string): SitePage | undefined {
  return pages.find((page) => page.slug === slug);
}

export function getSections(pages: SitePage[], slug: string): SiteSection[] {
  return findPage(pages, slug)?.sections ?? [];
}

export function setSections(pages: SitePage[], slug: string, sections: SiteSection[]): SitePage[] {
  return pages.map((page) => (page.slug === slug ? { ...page, sections } : page));
}

/** Old saved sites may have no pages at all. Always returns at least one page. */
export function ensurePages(pages: SitePage[] | undefined): SitePage[] {
  return pages && pages.length > 0 ? pages : [{ slug: "home", title: "Home", sections: [] }];
}