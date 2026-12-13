import fs from "node:fs";
import path from "node:path";

const epgRoot = process.argv[2] || "./upstream-epg";
const outputFile = process.argv[3] || "./indonesia.channels.xml";

const sources = [
  "sites/visionplus.id/visionplus.id_id.channels.xml",
  "sites/vidio.com/vidio.com.channels.xml",
  "sites/cubmu.com/cubmu.com.channels.xml",
];

const seenIds = new Set();
const lines = [];

for (const relPath of sources) {
  const fullPath = path.join(epgRoot, relPath);
  if (!fs.existsSync(fullPath)) continue;
  const xml = fs.readFileSync(fullPath, "utf8");

  for (const match of xml.matchAll(/<channel\s+([^>]*)>([^<]*)<\/channel>/g)) {
    const attrs = match[1];
    const name = match[2].trim();
    const idMatch = attrs.match(/xmltv_id="([^"]*)"/);
    const xmltvId = idMatch ? idMatch[1].trim() : "";
    if (!xmltvId || seenIds.has(xmltvId)) continue;
    seenIds.add(xmltvId);
    lines.push(`  <channel ${attrs}>${name}</channel>`);
  }
}

if (lines.length === 0) {
  throw new Error("No valid xmltv_id channels collected");
}

const xmlOut = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  "<channels>",
  ...lines,
  "</channels>",
  "",
].join("\n");

fs.writeFileSync(outputFile, xmlOut, "utf8");
console.log(`Generated ${outputFile} with ${lines.length} unique xmltv_id channels`);
