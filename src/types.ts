import type { MultilingualText } from "./lib/i18n";

export interface SiteConfig {
  author: string;
  description: string;
  lang: string;
  ogLocale: string;
  title: string;
  url: string;
}

// Links to in-page sections shown under the header. mdOnly marks sections hidden entirely below md
export type SectionLink = { id: string; label: string | MultilingualText; mdOnly?: boolean };

export type Link = { label: MultilingualText; href: string; icon?: string };

// Shared by service detail pages and the parts that draw their sections
export type Metric = { value: MultilingualText; unit: MultilingualText; label: MultilingualText };
// Headings use the same words as the top PRINCIPLES; bodies say only what was actually done for that service
export type Step = { no: string; title: MultilingualText; done: MultilingualText };
export type Fit = { text: MultilingualText; reason?: MultilingualText };
export type OfferingDetail = {
  line: MultilingualText;
  before: MultilingualText[];
  after: MultilingualText[];
  decisions: { title: MultilingualText; body: MultilingualText }[];
};
