// Uso: node test/probar.js [archivo.txt]
const fs = require("fs");
const path = require("path");
const { analyzeAll } = require("../rules.js");

const file = process.argv[2] || path.join(__dirname, "muestra.txt");
const paras = fs.readFileSync(file, "utf8").split(/\r?\n/);
const res = analyzeAll(paras);

console.log(`Palabras: ${res.words} | ${res.level} | ${res.density} por 100 palabras`);
console.log(`Fuertes: ${res.counts[3]}  Probables: ${res.counts[2]}  Débiles: ${res.counts[1]}\n`);
for (const f of res.findings) {
  console.log(`[${f.sev}] P${f.para + 1} ${f.name}: «${f.text.slice(0, 90)}»${f.occ ? " (aparición " + (f.occ + 1) + ")" : ""}`);
}
