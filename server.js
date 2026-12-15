// Servidor local para el complemento. Sin dependencias.
//   node server.js          -> https://localhost:3000 (necesario para Word)
//   node server.js --http   -> http://localhost:3000  (solo para probar el panel en un navegador)
const fs = require("fs");
const path = require("path");
const os = require("os");

const PORT = 3000;
const useHttp = process.argv.includes("--http");
const MIME = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".xml": "application/xml", ".png": "image/png", ".css": "text/css"
};

function handler(req, res) {
  let p = decodeURIComponent(req.url.split("?")[0]);
  if (p === "/") p = "/taskpane.html";
  const file = path.join(__dirname, path.normalize(p));
  if (!file.startsWith(__dirname) || p.includes("..") || p.startsWith("/test") || p.endsWith("server.js")) {
    res.writeHead(404); return res.end("No encontrado");
  }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end("No encontrado"); }
    res.writeHead(200, { "Content-Type": MIME[path.extname(file)] || "application/octet-stream", "Cache-Control": "no-store" });
    res.end(data);
  });
}

if (useHttp) {
  require("http").createServer(handler).listen(PORT, () => console.log(`http://localhost:${PORT}`));
} else {
  const dir = path.join(os.homedir(), ".office-addin-dev-certs");
  let opts;
  try {
    opts = { key: fs.readFileSync(path.join(dir, "localhost.key")), cert: fs.readFileSync(path.join(dir, "localhost.crt")) };
  } catch {
    console.error("Faltan los certificados de desarrollo. Ejecuta primero:\n  npx office-addin-dev-certs install");
    process.exit(1);
  }
  require("https").createServer(opts, handler).listen(PORT, () => console.log(`https://localhost:${PORT}`));
}
