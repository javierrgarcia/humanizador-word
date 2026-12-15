// Genera assets/icon-16.png, icon-32.png, icon-80.png (una "H" blanca sobre fondo índigo).
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

function png(size) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    for (let x = 0; x < size; x++) {
      const u = x / size, v = y / size;
      const bar = (u > 0.27 && u < 0.38 || u > 0.62 && u < 0.73) && v > 0.22 && v < 0.78;
      const mid = u >= 0.38 && u <= 0.62 && v > 0.45 && v < 0.55;
      const o = y * (size * 4 + 1) + 1 + x * 4;
      const c = bar || mid ? [255, 255, 255] : [59, 76, 202];
      raw[o] = c[0]; raw[o + 1] = c[1]; raw[o + 2] = c[2]; raw[o + 3] = 255;
    }
  }
  const chunk = (type, data) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type), data]);
    const crc = Buffer.alloc(4); crc.writeUInt32BE(zlib.crc32(td) >>> 0);
    return Buffer.concat([len, td, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0))
  ]);
}

fs.mkdirSync(path.join(__dirname, "assets"), { recursive: true });
for (const s of [16, 32, 80]) fs.writeFileSync(path.join(__dirname, "assets", `icon-${s}.png`), png(s));
console.log("Íconos creados.");
