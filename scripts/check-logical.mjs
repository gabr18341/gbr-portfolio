// Fails if physical-direction Tailwind utilities appear in src/ — use logical ones
// (ps/pe, ms/me, start/end, text-start/text-end) so the layout mirrors for Arabic.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const banned = /(?<![\w-])-?(?:ml|mr|pl|pr|left|right|rounded-l|rounded-r|border-l|border-r|text-left|text-right|float-left|float-right)(?:-[\w./[\]]+)?(?![\w-])/g;
const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(tsx?|css)$/.test(name)) files.push(p);
  }
})("src");

let bad = 0;
for (const file of files) {
  readFileSync(file, "utf8").split("\n").forEach((line, i) => {
    const classAttrs = line.match(/className=(["'`{])[^]*$/) ? line : "";
    for (const m of classAttrs.matchAll(banned)) {
      console.error(`${file}:${i + 1}: physical utility "${m[0]}" — use a logical one`);
      bad++;
    }
  });
}
if (bad) process.exit(1);
console.log(`check-logical: ${files.length} files OK`);
