// path: lib/ai/blueprints.ts
// Business blueprints: a proven section plan per kind of business, so a "complete website" request
// produces a full, different structure for a restaurant, a clinic, an agency and so on.
// Only section types the editor can really render are used.

interface PagePlan {
  title: string;
  sections: string;
}

export interface Blueprint {
  id: string;
  label: string;
  /** Words (English and Roman Urdu) that identify this kind of business. */
  keywords: RegExp;
  /** Id from lib/services/design-presets.ts. */
  preset: string;
  home: string[];
  pages: PagePlan[];
  tone: string;
}

export const BLUEPRINTS: Blueprint[] = [
  {
    id: "restaurant",
    label: "restaurant / food business",
    keywords: /restaurant|cafe|caf\u00e9|food|takeaway|take away|tanduri|tandoor|biryani|pizza|burger|bakery|catering|dhaba|karahi|bbq|grill|kitchen|khana|sweets|mithai/i,
    preset: "restaurant-dark",
    home: [
      "hero: the restaurant name or a mouth-watering promise as headline, one sentence about the food and place, button like \"View Menu\"",
      "about: the story and the cooking style in 2 short paragraphs",
      "services: 3 signature categories or dishes (title + one appetising sentence each)",
      "testimonials: 3 sample guest reviews",
      "faq: opening hours, delivery or takeaway, reservations",
      "contact: address, phone, email",
    ],
    pages: [
      { title: "Menu", sections: "services (3 menu categories), custom section with heading and text blocks listing 5 to 6 dishes with a short description" },
      { title: "About", sections: "about (story), team (4 people: chefs and staff)" },
      { title: "Contact", sections: "contact, faq" },
    ],
    tone: "warm, sensory, inviting",
  },
  {
    id: "clinic",
    label: "clinic / health business",
    keywords: /clinic|dentist|dental|doctor|hospital|medical|pharmacy|physio|therapy|dermat|skin care|eye care|diagnostic|laborator|wellness|health/i,
    preset: "clinic-clean",
    home: [
      "hero: trust-building headline about care and expertise, one reassuring sentence, button \"Book an Appointment\"",
      "services: 3 main treatments (title + benefit)",
      "about: who the doctors are and the approach to care",
      "team: 4 doctors or specialists (name + role)",
      "testimonials: 3 sample patient reviews",
      "faq: appointments, insurance or fees, emergency contact",
      "contact: address, phone, email",
    ],
    pages: [
      { title: "Services", sections: "services (3 treatments), faq" },
      { title: "About", sections: "about, team" },
      { title: "Contact", sections: "contact" },
    ],
    tone: "calm, professional, reassuring",
  },
  {
    id: "agency",
    label: "agency / software / technology business",
    keywords: /agency|web ?development|website development|software|saas|startup|app development|it company|digital|marketing|design studio|studio|technology|tech\b|\bai\b|branding|seo/i,
    preset: "agency-bold",
    home: [
      "hero: a bold outcome-focused headline, one sentence on what the agency does, button \"Start a Project\"",
      "services: 3 core services (title + outcome for the client)",
      "about: the team's approach in 2 short paragraphs",
      "pricing: 3 packages with a short feature list each (sample prices the customer must confirm)",
      "testimonials: 3 sample client reviews",
      "faq: process, timelines, support",
      "contact: email, phone",
    ],
    pages: [
      { title: "Services", sections: "services (3), faq" },
      { title: "About", sections: "about, team (4 people)" },
      { title: "Contact", sections: "contact" },
    ],
    tone: "confident, modern, precise",
  },
  {
    id: "construction",
    label: "construction / real estate / local services",
    keywords: /construction|builder|contractor|real estate|property|properties|plumb|electric|repair|renovation|interior|architect|logistics|transport|cleaning|solar|maintenance|ac service|painting/i,
    preset: "construction-solid",
    home: [
      "hero: strong promise of quality and reliability, one sentence, button \"Get a Free Quote\"",
      "services: 3 main services (title + benefit)",
      "about: experience and standards in 2 short paragraphs",
      "testimonials: 3 sample client reviews",
      "faq: quotes, timelines, warranty",
      "contact: phone, email, service area",
    ],
    pages: [
      { title: "Services", sections: "services (3), faq" },
      { title: "About", sections: "about, team" },
      { title: "Contact", sections: "contact" },
    ],
    tone: "solid, trustworthy, direct",
  },
  {
    id: "fashion",
    label: "fashion / luxury / retail brand",
    keywords: /clothing|clothes|fashion|boutique|apparel|shoes|jewel|diamond|luxury|garment|bags?\b|watch(es)?|perfume|brand|store|shop|ecommerce|e-commerce|online store|hotel|resort/i,
    preset: "luxury-black-gold",
    home: [
      "hero: elegant brand statement, one sentence about the collection, button \"Shop the Collection\"",
      "about: the brand story and craftsmanship in 2 short paragraphs",
      "services: 3 collections or product categories (title + short description)",
      "testimonials: 3 sample customer reviews",
      "faq: shipping, returns, sizing or care",
      "contact: email, phone",
    ],
    pages: [
      { title: "Collections", sections: "services (3 collections), custom section with heading and text blocks" },
      { title: "About", sections: "about, team" },
      { title: "Contact", sections: "contact, faq" },
    ],
    tone: "elegant, refined, aspirational",
  },
  {
    id: "beauty",
    label: "salon / beauty / spa",
    keywords: /salon|beauty|\bspa\b|makeup|barber|hair|nails?|skincare|massage|grooming/i,
    preset: "luxury-black-gold",
    home: [
      "hero: relaxing, confident headline, one sentence about the experience, button \"Book Now\"",
      "services: 3 signature treatments (title + benefit)",
      "about: the philosophy and the team in 2 short paragraphs",
      "pricing: 3 packages (sample prices the customer must confirm)",
      "testimonials: 3 sample client reviews",
      "contact: address, phone, email",
    ],
    pages: [
      { title: "Services", sections: "services (3), pricing" },
      { title: "About", sections: "about, team" },
      { title: "Contact", sections: "contact, faq" },
    ],
    tone: "soothing, stylish, personal",
  },
  {
    id: "education",
    label: "school / academy / training",
    keywords: /school|academy|college|university|course|tutor|coaching|training|institute|learning|classes|education/i,
    preset: "clinic-clean",
    home: [
      "hero: motivating headline about results, one sentence, button \"Enroll Now\"",
      "services: 3 programs or courses (title + who it is for)",
      "about: the teaching approach in 2 short paragraphs",
      "team: 4 teachers (name + subject)",
      "testimonials: 3 sample student or parent reviews",
      "faq: admission, fees, schedule",
      "contact: address, phone, email",
    ],
    pages: [
      { title: "Programs", sections: "services (3), faq" },
      { title: "About", sections: "about, team" },
      { title: "Contact", sections: "contact" },
    ],
    tone: "encouraging, clear, credible",
  },
  {
    id: "portfolio",
    label: "portfolio / freelancer / creative",
    keywords: /portfolio|photograph|freelanc|designer|personal website|resume|\bcv\b|videograph|artist|illustrator|developer/i,
    preset: "agency-bold",
    home: [
      "hero: first-person headline with the craft and a personal promise, button \"View My Work\"",
      "about: who you are and how you work in 2 short paragraphs",
      "services: 3 things you offer (title + outcome)",
      "testimonials: 3 sample client reviews",
      "contact: email, phone",
    ],
    pages: [
      { title: "About", sections: "about, faq" },
      { title: "Contact", sections: "contact" },
    ],
    tone: "personal, confident, creative",
  },
];

export const GENERIC_BLUEPRINT: Blueprint = {
  id: "generic",
  label: "general business",
  keywords: /$^/,
  preset: "tech-modern",
  home: [
    "hero: a clear benefit headline, one sentence on what the business does, an action button",
    "services: 3 main offers (title + benefit)",
    "about: the story and values in 2 short paragraphs",
    "testimonials: 3 sample customer reviews",
    "faq: 3 common questions",
    "contact: email, phone, address",
  ],
  pages: [
    { title: "Services", sections: "services (3), faq" },
    { title: "About", sections: "about, team" },
    { title: "Contact", sections: "contact" },
  ],
  tone: "clear, friendly, professional",
};

/** Picks the blueprint whose keywords appear most often in what the CUSTOMER wrote. */
export function detectBlueprint(customerTexts: string[]): Blueprint | null {
  const text = customerTexts.join(" \n ");
  let best: { blueprint: Blueprint; score: number } | null = null;
  for (const blueprint of BLUEPRINTS) {
    const matches = text.match(new RegExp(blueprint.keywords.source, "gi"));
    const score = matches ? matches.length : 0;
    if (score > 0 && (!best || score > best.score)) best = { blueprint, score };
  }
  return best ? best.blueprint : null;
}

/** Extra instructions appended to the system prompt. */
export function buildGuideBlock(customerTexts: string[]): string {
  const detected = detectBlueprint(customerTexts);
  const blueprint = detected ?? GENERIC_BLUEPRINT;

  const plan = [
    detected
      ? `DETECTED BUSINESS: ${blueprint.label}. Use apply_preset "${blueprint.preset}" (or the closest preset if the customer asked for another style). Tone: ${blueprint.tone}.`
      : `BUSINESS NOT RECOGNISED YET. If the customer wants a whole website and has not said what the business sells or offers, ask ONE short question about it (a business name alone is not enough) and return no actions. Otherwise use the general plan below with apply_preset "${blueprint.preset}".`,
    `HOME PAGE (replace_sections, in this order):\n${blueprint.home.map((line, i) => `${i + 1}. ${line}`).join("\n")}`,
    `OTHER PAGES (one add_page each, with its own sections):\n${blueprint.pages.map((page) => `- ${page.title}: ${page.sections}`).join("\n")}`,
  ].join("\n");

  return `BUILD GUIDE (use when the customer asks to create, rebuild or redo a whole website):
${plan}

QUALITY BAR:
- A complete website means the home page AND the other pages above. Do not stop after the home page.
- Fill EVERY text field of every section you create. Services: all 3 items with title and text. FAQ: all 3 questions with answers. No empty fields, no "Your headline here".
- Write specific copy for this business: concrete benefits, a clear promise in the headline (at most 8 words), one friendly sentence under it, a button text that starts with a verb. Never write lorem ipsum.
- Testimonials, team, pricing and opening hours are SAMPLE content: write realistic text and tell the customer in "reply" to replace it with real information. Never invent awards, famous clients or statistics.
- Put apply_preset first, then replace_sections for the home page, then the add_page actions. Keep "reply" to 2 or 3 sentences.
- The editor cannot do these yet: a custom header with navigation menu, a logo, sliders, animations, contact forms that collect messages, online ordering, booking or payments. If the customer asks for them, say in one short sentence that they are not available yet and continue with what is possible. Do not promise them.
- If the customer only wants a small change, ignore this guide and change only that.`;
}