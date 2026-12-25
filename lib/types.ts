export type Hero = { badge: string; head: string; hl: string; sub: string; cta: string };
export type Pkg = {
  name: string; speed: string; pop: boolean;
  price: { 1: number; 6: number; 12: number };
  features: string[];
};
export type Settings = { wa: string; promo: string; hours: string };

export type Benefit = { icon: string; title: string; desc: string };
export type Step = { title: string; desc: string };
export type Stat = { value: string; label: string };
export type FooterLink = { label: string; url: string };
export type FooterCol = { title: string; links: FooterLink[] };

export type Extra = {
  trust: string[];
  heroImage: string;
  heroSlides: { image: string; page: number }[];
  heroInterval: number;
  heroShowText: boolean;
  heroShowWidget: boolean;
  heroShowTrust: boolean;
  widget: { label: string; placeholder: string };
  leadForm: { title: string; sub: string; success: string };
  seo: { title: string; description: string };
  benefits: { eyebrow: string; title: string; hl: string; items: Benefit[] };
  packagesHead: { eyebrow: string; title: string; hl: string; sub: string };
  steps: { eyebrow: string; title: string; hl: string; items: Step[] };
  coverage: { eyebrow: string; title: string; hl: string; sub: string; note: string; cities: string[] };
  stats: Stat[];
  testimonial: { quote: string; author: string };
  cta: { title: string; sub: string };
  footer: { desc: string; cols: FooterCol[]; copyright: string };
  awards: { title: string; items: { image: string; label: string }[] };
};

export type Content = { hero: Hero; packages: Pkg[]; settings: Settings; extra: Extra };

// ===== Iklan & Ads (modul master) =====
export type AdSettings = {
  ga4_id: string;
  google_ads_id: string;
  google_ads_label: string;
  meta_pixel: string;
  gtm_id: string;
  tiktok_pixel: string;
};
export type AdCampaign = {
  id: string;
  created_at?: string;
  platform: string;   // google | meta | tiktok | lainnya
  name: string;
  status: string;     // draft | aktif | jeda | selesai
  objective: string;
  budget: number;
  spend: number;
  start_date: string | null;
  end_date: string | null;
  landing_url: string;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_content: string;
  notes: string;
};
