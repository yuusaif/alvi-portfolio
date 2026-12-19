import { mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const input = process.argv[2];
if (!input) throw new Error("Run via scripts/agent-bootstrap.sh");
const output = join(root, ".agent-context");
mkdirSync(output, { recursive: true });
// Git supplies one consistent inventory of tracked and non-ignored untracked files.
const files = [...new Set(readFileSync(join(input, "files"), "utf8").split("\0").filter(Boolean))]
  .filter((path) => { try { return statSync(join(root, path)).isFile(); } catch { return false; } }).sort();
const markdown = files.filter((path) => path.endsWith(".md"));
const clean = (value) => value.replace(/[\t\r\n]+/g, " ").trim();
const rows = markdown.map((path) => {
  const content = readFileSync(join(root, path), "utf8");
  const headings = [...content.matchAll(/^#{1,6}\s+(.+)$/gm)].map((match) => clean(match[1]));
  const title = headings.find((heading) => heading.toLowerCase() !== "title") ?? path;
  const date = content.match(/^\s*-?\s*Date:\s*(.+)$/im)?.[1] ?? "-";
  const status = content.match(/^\s*-?\s*Status:\s*(.+)$/im)?.[1] ?? "-";
  return [path, title, clean(date), clean(status), headings.slice(0, 8).join(" | ")];
});
const branch = readFileSync(join(input, "branch"), "utf8").trim() || "detached HEAD";
const commit = readFileSync(join(input, "commit"), "utf8").trim();
const status = readFileSync(join(input, "status"), "utf8").trim();
const scripts = JSON.parse(readFileSync(join(root, "package.json"), "utf8")).scripts ?? {};
const knownPaths = ["AGENTS.md", "README.md", "docs/architecture.md", "app/page.tsx", "app/cv/page.tsx", "app/layout.tsx", "app/globals.css", "features/constellation", "tests/e2e", ".github/workflows/ci.yml"];
const present = knownPaths.filter((path) => files.some((file) => file === path || file.startsWith(`${path}/`)));
const stamp = new Date().toISOString();
const snapshot = `# Repository context snapshot\n\n- Generated: ${stamp}\n- Branch: ${branch}\n- Commit: ${commit}\n- Working tree: ${status ? "has uncommitted changes; inspect git status" : "clean"}\n\nThis snapshot is a navigation aid, not proof of current behavior. Inspect source and tests. Plans and numbered feature logs are historical.\n\n## Existing references\n\n${present.map((path) => `- \`${path}\``).join("\n")}\n\n## Package scripts\n\n${Object.entries(scripts).map(([name, value]) => `- \`${name}\`: \`${value}\``).join("\n")}\n\n## Discovery\n\n- Run \`npm run agent:lookup -- "task keywords"\` to search source and documentation.\n- Full inventory: \`.agent-context/file-index.txt\`; Markdown index: \`.agent-context/md-knowledge.md\`.\n`;
const tsv = ["path\ttitle\tdate\tstatus\theadings", ...rows.map((row) => row.join("\t"))].join("\n") + "\n";
const knowledge = `# Markdown index\n\nGenerated: ${stamp}. Historical documents are not necessarily current.\n\n| Path | Title | Date | Status | Headings |\n| --- | --- | --- | --- | --- |\n${rows.map((row) => `| ${row.map((value) => value.replaceAll("|", "\\|")).join(" | ")} |`).join("\n")}\n`;
for (const [name, contents] of Object.entries({ "repo-context.md": snapshot, "file-index.txt": files.join("\n") + "\n", "md-index.tsv": tsv, "md-knowledge.md": knowledge })) {
  const target = join(output, name);
  const temporary = `${target}.${process.pid}.tmp`;
  writeFileSync(temporary, contents);
  renameSync(temporary, target);
  console.log(`Generated ${target}`);
}
