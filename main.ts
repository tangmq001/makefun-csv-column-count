import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Grader mode (no argument): read the only .in file in the input
// directory and write <id>.out in the output directory.
// Local mode (file path argument): write the result to stdout.
const argPath = process.argv[2];
let text;
let outputPath = null;
if (argPath) {
  text = readFileSync(argPath, "utf8");
} else {
  const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const inputName = readdirSync(inputDir).find((name) =>
    name.endsWith(".in"),
  );
  text = readFileSync(join(inputDir, inputName), "utf8");
  outputPath = join(outputDir, inputName.replace(/\.in$/, ".out"));
}

let result = "";
if (text.length > 0) {
  // Split into lines on \n. A trailing \n terminates the last line
  // rather than starting a new empty one. A trailing \r is part of the
  // line and never affects the count.
  const lines = text.split("\n");
  if (lines[lines.length - 1] === "") {
    lines.pop();
  }
  const out = [];
  for (const line of lines) {
    let commas = 0;
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          // Doubled quote inside a quoted section: one literal quote.
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === "," && !inQuotes) {
        commas++;
      }
    }
    out.push(String(commas + 1));
  }
  result = out.join("\n") + "\n";
}

if (outputPath) {
  writeFileSync(outputPath, result);
} else {
  process.stdout.write(result);
}
