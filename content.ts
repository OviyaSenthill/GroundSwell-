/**
 * All site copy, links and metadata live here.
 *
 * To launch, replace every [BRACKETED] placeholder below.
 * Search this file for "[" to find them all.
 * In headings, \n forces a line break.
 */

export const links = {
  /** Full URL of the interest form, e.g. "https://forms.gle/abc123" */
  interestForm: "[INTEREST FORM URL]",
  /** Address only, no "mailto:", e.g. "hello@example.org" */
  contactEmail: "[CONTACT EMAIL]",
};

export const site = {
  name: "Groundswell",
  title: "Groundswell · An invite-only summit at UC San Diego",
  description:
    "An intimate, deliberately curated summit at UC San Diego bringing together founders, investors, industry leaders, scientists and emerging talent. April 2027, La Jolla.",
};

export const nav = {
  links: [
    { label: "Why", href: "#why" },
    { label: "The room", href: "#room" },
    { label: "Format", href: "#format" },
    { label: "Partner", href: "#partner" },
  ],
  cta: { label: "Request an invitation", href: "#invitation" },
};

export const hero = {
  label: "April 2027 · La Jolla · By invitation",
  headline:
    "Where Southern California’s frontier science meets the people who build it.",
  subhead:
    "An intimate, deliberately curated summit at UC San Diego bringing together founders, investors, industry leaders, scientists and emerging talent. Substance over spectacle.",
  primary: { label: "Request an invitation", href: "#invitation" },
  secondary: { label: "Partner with us", href: "#partner" },
};

/** The drawn wordmark is fixed artwork: see EntwinedWordmark.tsx. */
export const definition = {
  word: "groundswell",
  syllables: "ground·swell",
  pronunciation: "/ˈɡraʊndswel/",
  partOfSpeech: "noun",
  senses: [
    {
      meaning: "a large or extensive swell in the sea.",
      example: "the groundswell rose long before it reached the shore",
    },
    {
      meaning:
        "a buildup of opinion or feeling in a large section of the population.",
      example: "a groundswell of support for bold ideas",
    },
  ],
};

export const stats = [
  { prefix: "~", value: 80, label: "guests" },
  { prefix: "", value: 5, label: "communities" },
  { prefix: "", value: 1, label: "day by the ocean" },
  { prefix: "", value: 0, label: "keynotes" },
];

export const why = {
  label: "Why San Diego",
  heading: "The technical heart of Southern California.",
  body: [
    "Southern California has the industry and the startups. UC San Diego has the technical depth: one of the largest research universities in the region, surrounded by leaders in biotech, medtech, wireless, robotics and defense.",
    "Groundswell gives that ecosystem a place to meet. It isn’t a conference for clients and vendors. It’s a room for serious conversations and debate about where frontier technology is headed, and who will build it.",
  ],
};

export const room = {
  label: "The room",
  heading: "Around 80 people. Every one of them exceptional.",
  subhead:
    "Guests are handpicked across five groups, so every conversation crosses disciplines.",
  /** The dot visual expects exactly five groups. */
  groups: [
    {
      title: "Founders",
      body: "Builders of cutting-edge startups across the region",
    },
    { title: "Investors", body: "The people backing what comes next" },
    {
      title: "Industry leaders",
      body: "Operators who scale technology into the world",
    },
    {
      title: "Researchers",
      body: "Scientists whose work is close to becoming a company",
    },
    {
      title: "Emerging talent",
      body: "Handpicked students who are already building",
    },
  ],
};

export const format = {
  label: "The format",
  heading: "No keynotes.\nReal conversations.",
  items: [
    {
      title: "Matched discussions",
      body: "Small groups, chosen ahead of time, so you meet the people you’ll get the most from.",
    },
    {
      title: "Open debates",
      body: "Unscripted debates on the future of technology, with the whole room invited to weigh in.",
    },
    {
      title: "Seated dinner by the ocean",
      body: "Assigned seating at an oceanfront venue, so the best conversations keep going.",
    },
  ],
};

export const everyYear = {
  label: "Every year",
  heading: "A community that compounds.",
  body: "Each year brings a new generation of builders, new discoveries from the university and new commercial opportunities, alongside the people you met before. Groundswell becomes more valuable as the relationships in it deepen.",
  /** One ring per year in the ripple visual, innermost first. */
  rings: ["2027", "2028", "2029", "2030", "2031"],
};

export const cta = {
  invitation: {
    title: "Request an invitation",
    body: "Attendance is by invitation. Tell us about yourself or nominate someone exceptional.",
    button: { label: "Request an invitation", href: links.interestForm },
  },
  partner: {
    title: "Partner with Groundswell",
    body: "Support the inaugural summit and put your organization in a room of founders, researchers and investors shaping what’s next.",
    button: {
      label: "Partner with us",
      href: `mailto:${links.contactEmail}`,
    },
  },
};

export const footer = {
  left: "Groundswell · Organized by Poseidon Fellows at UC San Diego",
  right: "La Jolla, California · April 2027",
};
