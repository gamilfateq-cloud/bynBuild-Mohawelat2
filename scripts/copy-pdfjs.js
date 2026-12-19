#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const rootDir = path.resolve(__dirname, "..");
const pdfjsDir = path.join(rootDir, "node_modules", "pdfjs-dist");
const vendorDir = path.join(rootDir, "www", "vendor");

const requiredFiles = [
  { src: path.join(pdfjsDir, "build", "pdf.min.js"), dst: path.join(vendorDir, "pdf.min.js") },
  { src: path.join(pdfjsDir, "build", "pdf.worker.min.js"), dst: path.join(vendorDir, "pdf.worker.min.js") }
];

for (const item of requiredFiles) {
  if (!fs.existsSync(item.src)) {
    console.error("Missing required PDF.js asset:", item.src);
    process.exit(1);
  }
}

fs.rmSync(vendorDir, { recursive: true, force: true });
fs.mkdirSync(vendorDir, { recursive: true });

for (const item of requiredFiles) {
  fs.copyFileSync(item.src, item.dst);
  const stat = fs.statSync(item.dst);
  if (stat.size === 0) {
    console.error("Copied file is empty:", item.dst);
    process.exit(1);
  }
  console.log(`Copied ${path.basename(item.dst)} (${stat.size} bytes)`);
}

let hasCmaps = false;
const cmapsSrc = path.join(pdfjsDir, "cmaps");
if (fs.existsSync(cmapsSrc)) {
  fs.cpSync(cmapsSrc, path.join(vendorDir, "cmaps"), { recursive: true });
  hasCmaps = true;
  console.log("Copied cmaps/ directory");
}

let hasStandardFonts = false;
const fontsSrc = path.join(pdfjsDir, "standard_fonts");
if (fs.existsSync(fontsSrc)) {
  fs.cpSync(fontsSrc, path.join(vendorDir, "standard_fonts"), { recursive: true });
  hasStandardFonts = true;
  console.log("Copied standard_fonts/ directory");
}

const configContent =
  "window.__PDFJS_VENDOR_CONFIG__ = " +
  JSON.stringify({ version: "3.11.174", hasCmaps, hasStandardFonts }) +
  ";\n";
fs.writeFileSync(path.join(vendorDir, "pdfjs-config.js"), configContent, "utf8");
console.log("Generated www/vendor/pdfjs-config.js:", JSON.stringify({ version: "3.11.174", hasCmaps, hasStandardFonts }));
