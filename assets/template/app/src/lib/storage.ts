import { conteudo } from "../conteudo";

// Prefixadas pelo slug do lead: dois demos abertos no mesmo navegador não
// misturam estado (e a chave para de dizer "sandra" em site de outra pessoa).
const P = conteudo.slug.replace(/-/g, "_");

export const STORAGE_KEYS = {
  prefs: `${P}_site_prefs`,
  lead: `${P}_site_lead`,
  lastViewedProject: `${P}_site_last_project`,
} as const;

export type SitePrefs = {
  theme: "light";
  cookiesAccepted: boolean;
  lastVisit: string;
};

export type SiteLead = {
  name: string;
  whatsapp: string;
  serviceInterest: string;
  submittedAt: string;
};

export const DEFAULT_PREFS: SitePrefs = {
  theme: "light",
  cookiesAccepted: false,
  lastVisit: "",
};

export const DEFAULT_LEAD: SiteLead = {
  name: "",
  whatsapp: "",
  serviceInterest: "",
  submittedAt: "",
};
