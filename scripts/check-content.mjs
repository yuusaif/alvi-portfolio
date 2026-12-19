import { createRequire } from "node:module";
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import ts from "typescript";
import { validateContent } from "./content-validation.mjs";

// Transpile the actual content modules into an isolated temporary CommonJS tree.
// Type checking remains the responsibility of npm run typecheck.
const source = join(process.cwd(), "features/constellation/content");
const temporary = mkdtempSync(join(tmpdir(), "portfolio-content-"));
try {
  function compile(dir) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const file = join(dir, entry.name);
      if (entry.isDirectory()) compile(file);
      else if (entry.isFile() && file.endsWith(".ts")) {
        const destination = join(temporary, relative(source, file).replace(/\.ts$/, ".js"));
        mkdirSync(dirname(destination), { recursive: true });
        const result = ts.transpileModule(readFileSync(file, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } });
        writeFileSync(destination, result.outputText);
      }
    }
  }
  compile(source);
  const require = createRequire(import.meta.url);
  const { categories } = require(join(temporary, "index.js"));
  const { connections } = require(join(temporary, "connections.js"));
  const errors = validateContent(categories, connections);
  if (errors.length) {
    console.error(errors.join("\n"));
    process.exitCode = 1;
  } else console.log(`Portfolio content valid: ${categories.length} categories, ${connections.length} relationships.`);
} finally {
  rmSync(temporary, { recursive: true, force: true });
}
