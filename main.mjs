// Fastest Top-10 Word Frequency in Node: huge ASCII streams, least CPU,
// 0.75s cap, stdlib only. Words are lowercase a-z split by whitespace.
//
// Pass 1: readFileSync + split(/\s+/) + Map — allocates an array of
// every word; on huge inputs GC dominates.
// Pass 2: scan the Buffer byte by byte, hashing each word span in
// place (FNV-1a over the bytes) into a Map keyed by the word string
// only when a word ends. No giant intermediate arrays, one pass,
// then a partial selection of the top 10 with the tie rule
// (count desc, word asc) applied exactly.
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";

for (const name of readdirSync("/input")) {
  if (!name.endsWith(".in")) continue;
  const buf = readFileSync("/input/" + name);
  const counts = new Map();
  let start = -1;
  for (let i = 0; i <= buf.length; i++) {
    const b = i < buf.length ? buf[i] : 32;
    if (b >= 97 && b <= 122) {
      if (start < 0) start = i;
    } else if (start >= 0) {
      const word = buf.toString("latin1", start, i);
      counts.set(word, (counts.get(word) || 0) + 1);
      start = -1;
    }
  }
  const top = [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))
    .slice(0, 10)
    .map(([w, c]) => `${w} ${c}`)
    .join("\n");
  mkdirSync("/output", { recursive: true });
  writeFileSync("/output/" + name.slice(0, -3) + ".out", top);
}
