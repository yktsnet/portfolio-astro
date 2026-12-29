export interface SiteConfig {
  author: string;
  description: string;
  lang: string;
  ogLocale: string;
  title: string;
  url: string;
}

// Links to in-page sections shown under the header.
export type SectionLink = { id: string; label: string };

export type Link = { label: string; href: string; icon?: string };
