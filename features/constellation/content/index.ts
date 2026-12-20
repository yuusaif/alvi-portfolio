import { items as work } from "./work/connections";
import { items as research } from "./research/connections";
import { items as projects } from "./projects/connections";
import { items as friends } from "./friends/connections";
import { items as profiles } from "./profiles/connections";
import { items as hobbies } from "./hobbies/connections";
import { items as resources } from "./resources/connections";
import { items as achievements } from "./achievements/connections";
import { items as education } from "./education/connections";
import type { Category } from "./types";

export const categories: Category[] = [
  { id: "work", title: "Work", description: "Professional work and the people and problems behind it.", items: work },
  { id: "research", title: "Research", description: "Questions, investigations, and ideas in progress.", items: research },
  { id: "projects", title: "Projects", description: "Things built, explored, and shared.", items: projects },
  { id: "friends", title: "Friends", description: "People and collaborators along the way.", items: friends },
  { id: "profiles", title: "Profiles", description: "Find me elsewhere on the internet.", items: profiles },
  { id: "hobbies", title: "Hobbies", description: "Interests and small joys beyond the work.", items: hobbies },
  { id: "resources", title: "Resources", description: "Useful things worth keeping and sharing.", items: resources },
  { id: "achievements", title: "Achievements", description: "Milestones, recognition, and credentials.", items: achievements },
  { id: "education", title: "Education", description: "Learning, studies, and experiences that shaped the journey.", items: education },
];

export const profile = {
  name: "Saif Alvi",
  fullName: "Md. Saif Alvi",
  role: "Software Engineer & Researcher",
  location: "Dhaka, Bangladesh",
};

export const skills = [
  { title: "Programming & scientific computing", description: "C, C++, Python, JavaScript, TypeScript, SQL, shell scripting, MATLAB/Simulink" },
  { title: "Web development & APIs", description: "Django, Django REST Framework, React, Next.js, HTML, CSS, Tailwind CSS, REST, GraphQL, Payload CMS, Shopify" },
  { title: "Databases & messaging", description: "PostgreSQL, RabbitMQ, BullMQ" },
  { title: "Software engineering & tools", description: "Linux, Git, GitHub Actions, pytest, Postman, SonarQube, AI-assisted development" },
  { title: "Languages", description: "Bangla (native), English (CEFR C1, TOEFL iBT 5.5/6)" },
];
