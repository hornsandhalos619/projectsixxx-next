export const SERVICE_INQUIRE_EMAIL = "6@projectsixxx.com";

export type ServiceTier = {
  id: string;
  name: string;
  price: string;
  dek: string;
  items: string[];
};

/**
 * Public service lineup from 6. Starting prices only.
 * No invented clients, stats, or case studies.
 */
export const serviceTiers: ServiceTier[] = [
  {
    id: "micro",
    name: "Quick-hit micro-tasks",
    price: "$15",
    dek: "One small fix. Clear in, clear out.",
    items: [
      "Copy polish for a short page, caption, or listing",
      "Google Business Profile or bio cleanup",
      "Single visual asset: one graphic, crop, or layout pass",
    ],
  },
  {
    id: "packs",
    name: "Small business packs",
    price: "$50–$75",
    dek: "A tight pack for a shop, studio, or local page.",
    items: [
      "Flyer or menu redesign",
      "Google Business Profile refresh",
      "Two-week social post pack",
    ],
  },
  {
    id: "automations",
    name: "Starter automations",
    price: "$100–$150",
    dek: "A first workflow that saves repeat clicks.",
    items: [
      "Lead intake that lands in one inbox or sheet",
      "Auto-reply for common questions",
      "Review-request workflow after a job is done",
    ],
  },
  {
    id: "scope",
    name: "Audits, agents, and care",
    price: "Priced by scope",
    dek: "Larger work gets a written scope before any build.",
    items: [
      "Custom AI workflow audit",
      "Full agentic integration, kept on a leash",
      "Ongoing monthly maintenance",
    ],
  },
];
