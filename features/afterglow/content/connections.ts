import { sectionIds, type SectionId } from "./portfolio";

export type Connection = {
  id: string;
  from: SectionId;
  to: SectionId;
  label: string;
  example?: boolean;
};

const exampleGroups = [
  ["work", "friends", ["Design partner", "Studio crew", "Team lunch", "Code review", "Pair programming", "Coffee break", "Project chat", "Demo day", "First team", "Open source", "Hack night", "After hours"]],
  ["work", "research", ["Field notes", "Experiments", "Signal processing", "Prototypes"]],
  ["research", "hobbies", ["Creative coding", "Sound studies", "Visual sketches"]],
  ["friends", "hobbies", ["Photo walks", "Playlists", "Film club"]],
] as const;

export const initialConnections: readonly Connection[] = exampleGroups.flatMap(
  ([from, to, labels]) => labels.map((label, index) => ({
    id: `example-${from}-${to}-${index}`, from, to, label, example: true,
  })),
);

export function isSectionId(value: unknown): value is SectionId {
  return typeof value === "string" && sectionIds.some((id) => id === value);
}

export function parseConnections(raw: string): Connection[] | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    const usedIds = new Set<string>();
    return parsed.filter((value): value is Connection => {
      if (typeof value !== "object" || !value) return false;
      const { id, from, to, label } = value as Partial<Connection>;
      if (typeof id !== "string" || usedIds.has(id) || typeof label !== "string" ||
        !isSectionId(from) || !isSectionId(to) || from === to) return false;
      usedIds.add(id);
      return true;
    });
  } catch {
    return null;
  }
}
