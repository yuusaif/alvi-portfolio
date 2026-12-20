import type { Metadata } from "next";
import Link from "next/link";
import { categories, profile, skills } from "@/features/constellation/content";

export const metadata: Metadata = { title: "Saif Alvi · Curriculum Vitae" };

const sections = ["work", "research", "education", "projects", "achievements"];
const contactLinks = categories.find((category) => category.id === "profiles")!.items
  .filter((item) => ["email", "github", "linkedin"].includes(item.id));

export default function CvPage() {
  return (
    <main className="min-h-screen bg-[#f8f3e9] px-6 py-12 text-[#142238]">
      <article className="mx-auto max-w-2xl space-y-8">
        <Link prefetch={false} href="/" className="inline-block py-3 underline print:hidden">← Portfolio</Link>
        <header>
          <h1 className="profile-title text-6xl"><span className="sr-only">{profile.name}</span></h1>
          <p className="mt-2 text-lg">{profile.role}</p>
          <p className="mt-4">{profile.fullName} · {profile.location}</p>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2">
            {contactLinks.map((item) => (
              <li key={item.id}>
                <a className="underline" href={item.url}>{item.id === "email" ? item.url?.replace("mailto:", "") : item.title}</a>
              </li>
            ))}
          </ul>
        </header>
        {sections.map((id) => {
          const category = categories.find((entry) => entry.id === id);
          if (!category) return null;
          return (
            <section key={id} className="border-t border-[#aab5bb] pt-4">
              <h2 className="text-3xl">{category.title}</h2>
              <ul className="mt-4 space-y-4">
                {category.items.map((item) => (
                  <li key={item.id} className="break-inside-avoid">
                    <h3 className="font-semibold">
                      {item.url ? <a className="underline" href={item.url}>{item.title}</a> : item.title}
                    </h3>
                    {item.date && <p className="text-sm">{item.date}</p>}
                    <p>{item.description}</p>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
        <section id="skills" className="border-t border-[#aab5bb] pt-4">
          <h2 className="text-3xl">Skills</h2>
          <dl className="mt-4 space-y-3">
            {skills.map((skill) => (
              <div key={skill.title} className="break-inside-avoid">
                <dt className="font-semibold">{skill.title}</dt>
                <dd>{skill.description}</dd>
              </div>
            ))}
          </dl>
        </section>
      </article>
    </main>
  );
}
