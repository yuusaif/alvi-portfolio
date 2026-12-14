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
  details: readonly { heading: string; text: string }[];
  topics: readonly string[];
};

export const sections: Record<SectionId, Section> = {
  work: {
    title: "Work",
    dimensions: [286, 309],
    details: [
      { heading: "Between Signals", text: "An illustrated portfolio where projects, people and interests share the same sky." },
      { heading: "Behind the scene", text: "Four keepsakes float above Dhaka at dusk. On the promenade, two figures stay still while everyone else moves." },
    ],
    topics: ["Between Signals", "Web design", "Engineering", "Selected work", "Motion studies", "Illustration", "Experiments", "Archive"],
  },
  research: {
    title: "Research",
    dimensions: [267, 330],
    details: [
      { heading: "AI & software engineering", text: "What do developers need to understand when an AI agent writes and maintains the code?" },
      { heading: "A question about review", text: "When a change spans several files, what evidence would help a reviewer decide whether to trust it?" },
    ],
    topics: ["Wireless", "LoRa", "Networks", "Radio", "Reading list", "Lab notes", "Papers", "Questions", "AI"],
  },
  friends: {
    title: "Friends",
    dimensions: [343, 259],
    details: [
      { heading: "The people behind the work", text: "Some friendships start with a shared desk. Others start with a message sent half a world away." },
      { heading: "A shared language", text: "Inside jokes, late replies and the songs we keep sending back and forth." },
    ],
    topics: ["Meetups", "Classmates", "Collaborators", "Memories", "Travel", "Conversations", "Campus"],
  },
  hobbies: {
    title: "Hobbies",
    dimensions: [302, 308],
    details: [
      { heading: "On repeat", text: "A place for the music, films and small obsessions that find their way into my work." },
      { heading: "A frame worth keeping", text: "A crowded street at sunset. Everyone is going somewhere except the two figures facing each other." },
    ],
    topics: ["Photography", "Films", "Sketching", "Music", "Cats", "Walking", "Manga", "Collecting"],
  },
};
