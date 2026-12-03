import { readdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
const assets = ["/index.html", ...readdirSync("dist/assets").map(name => `/assets/${name}`)];
const version = createHash("sha256").update(JSON.stringify(assets)).digest("hex").slice(0, 12);
writeFileSync("dist/tripAssets.js", `self.tripAssets = ${JSON.stringify(assets)};\nself.tripCacheName = "smart-trip-shell-${version}";\n`);
