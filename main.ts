// Two-sentence horror entry: the scare is a summary that worked too well.
// The program writes the story to /output/entry.txt, creating the folder
// first because the grading sandbox may not provide it, then reads the
// file back and refuses to pass quietly if anything drifted.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const story =
  "My agent summarized my father's hospital updates for our family chat, " +
  "deciding which repeated words were safe to cut. " +
  "By the fourth morning 'he asked for you' was gone, 'no change' remained, " +
  "and we thanked it for keeping the updates so calm.";

// Gate guardrails, checked before anything touches disk: the story must
// stay inside 1..280 characters, hold exactly two sentences, and carry no
// stray whitespace that would change how it reads.
const trimmed = story.trim();
if (trimmed !== story) throw new Error("story has stray outer whitespace");
if (story.length < 1 || story.length > 280) {
  throw new Error(`story length ${story.length} is outside 1..280`);
}
const sentenceEnds = story.match(/[.!?](?=\s|$)/g) ?? [];
if (sentenceEnds.length !== 2) {
  throw new Error(`expected two sentences, counted ${sentenceEnds.length}`);
}
if (/\s{2,}/.test(story)) throw new Error("story contains doubled spaces");

const target = "/output/entry.txt";
mkdirSync(dirname(target), { recursive: true });
writeFileSync(target, story + "\n", "utf8");

// Read-back verification: what the judge will see must be the story above,
// byte for byte apart from the trailing newline.
const written = readFileSync(target, "utf8");
if (written !== story + "\n") {
  throw new Error("written entry does not match the intended story");
}
console.log(`wrote ${story.length} characters to ${target}`);
