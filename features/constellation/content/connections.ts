import type { Connection } from "./types";

// Endpoints use category-id/item-id. The label reads from the source to the target.
export const connections: Connection[] = [
  { from: "projects/kuetx", to: "work/geeky-solutions", label: "Built during" },
  { from: "projects/kuetx", to: "friends/imamul-islam-ifti", label: "Built with" },
  { from: "projects/kuetx", to: "friends/syed-nazib-sadi", label: "Built with" },
  { from: "projects/kuetx", to: "achievements/learnathon", label: "Recognized at" },
  { from: "projects/kuetx", to: "resources/kuetx-writeup", label: "Described in" },
  { from: "projects/kuetx", to: "profiles/github", label: "Public code" },
  { from: "resources/kuetx-writeup", to: "profiles/linkedin", label: "Posted on" },
  { from: "research/wsn-thesis", to: "education/kuet", label: "Completed at" },
  { from: "research/rise", to: "research/fastener-detection", label: "Contributed to" },
  { from: "research/wsn-thesis", to: "research/dgs-wsn", label: "Led to" },
  { from: "achievements/merit-scholarship", to: "education/kuet", label: "Awarded during studies at" },
  { from: "achievements/apploye-hackathon", to: "work/apploye", label: "Organized by" },
  { from: "hobbies/competitive-programming", to: "achievements/problem-solving", label: "Reached" },
];
