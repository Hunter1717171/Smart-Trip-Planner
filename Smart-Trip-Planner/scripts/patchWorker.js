import { readFileSync, writeFileSync } from "node:fs";
const path = "public/mockServiceWorker.js";
let source = readFileSync(path, "utf8");
if (!source.includes("self.handleTripAsset")) {
  const pattern = /self\.addEventListener\(['"]fetch['"],\s*(?:function\s*\(event\)|\(event\)\s*=>|event\s*=>)\s*\{/;
  if (!pattern.test(source)) throw new Error("MSW fetch handler not found");
  source = "importScripts('/tripOffline.js');\n" + source.replace(pattern, match => `${match}\n  if (self.handleTripAsset(event)) return;`);
  writeFileSync(path, source);
}
