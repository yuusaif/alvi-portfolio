export const sectionIds = ["work", "research", "friends", "hobbies"] as const;
export type SectionId = (typeof sectionIds)[number];

export const art = (name: string) => `/afterglow/art/${name}.webp`;

export const profile = {
  givenName: "Saif",
  familyName: "Alvi",
  role: "Software engineer & researcher",
  github: "https://github.com/yuusaif",
  email: "alvi676@gmail.com",
};

type Section = {
  title: string;
  dimensions: readonly [number, number];
  description: string;
  topics: readonly string[];
};

export const sections: Record<SectionId, Section> = {
  work: {
    title: "Work",
    dimensions: [286, 309],
    description: "Software for SaaS products, content management systems, Shopify apps, and browser extensions. Between Signals is a study in illustration, animation, and interactive design.",
    topics: ["Between Signals", "Web design", "Engineering", "Selected work", "Motion studies", "Illustration", "Experiments", "Archive"],
  },
  research: {
    title: "Research",
    dimensions: [267, 330],
    description: "I study wireless communications, with interests in LoRa, low-power networks, software-defined radios, and receiver synchronization.",
    topics: ["Wireless", "LoRa", "Networks", "Radio", "Reading list", "Lab notes", "Papers", "Questions", "AI"],
  },
  friends: {
    title: "Friends",
    dimensions: [343, 259],
    description: "A space for the people, conversations, and shared interests behind the work.",
    topics: ["Meetups", "Classmates", "Collaborators", "Memories", "Travel", "Conversations", "Campus"],
  },
  hobbies: {
    title: "Hobbies",
    dimensions: [302, 308],
    description: "The films, sounds, sketches, and everyday details that find their way into my work.",
    topics: ["Photography", "Films", "Sketching", "Music", "Cats", "Walking", "Manga", "Collecting"],
  },
};
