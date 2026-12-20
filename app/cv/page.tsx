import type { Metadata } from "next";
import Link from "next/link";
import { categories } from "@/features/constellation/content";

export const metadata: Metadata = { title: "Saif Alvi · Curriculum Vitae" };

const sections = ["work", "research", "education", "projects", "achievements"];

export default function CvPage() {
  return (
    <main className="min-h-screen bg-[#f8f3e9] px-6 py-12 text-[#142238]">
      <article className="mx-auto max-w-2xl space-y-8">
        <Link prefetch={false} href="/" className="inline-block py-3 underline print:hidden">← Portfolio</Link>
        <header>
          <h1 className="font-['Instrument_Serif'] text-6xl">Saif Alvi</h1>
          <p className="mt-2 text-lg">Software Engineer & Researcher</p>
          <p className="mt-4">Dhaka, Bangladesh</p>
        </header>
        {sections.map((id) => {
          const category = categories.find((entry) => entry.id === id);
          if (!category) return null;
          return (
            <section key={id} className="border-t border-[#aab5bb] pt-4">
              <h2 className="font-['Instrument_Serif'] text-3xl">{category.title}</h2>
              <ul className="mt-4 space-y-4">
                {category.items.map((item) => (
                  <li key={item.id} className="break-inside-avoid">
                    <h3 className="font-semibold">{item.title}</h3>
                    {item.date && <p className="text-sm">{item.date}</p>}
                    <p>{item.description}</p>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </article>
    </main>
  );
}
