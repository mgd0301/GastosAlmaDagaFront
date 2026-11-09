// Genera assets/icon.png — gradiente violeta→verde igual al de la app
const { PNG } = require('pngjs');
const fs      = require('fs');
const path    = require('path');

const SIZE = 1024;
const png  = new PNG({ width: SIZE, height: SIZE, filterType: -1 });

// Colores: #6C63FF (violeta) → #00C896 (verde), diagonal
const from = { r: 0x6C, g: 0x63, b: 0xFF };
const to   = { r: 0x00, g: 0xC8, b: 0x96 };

for (let y = 0; y < SIZE; y++) {
  for (let x = 0; x < SIZE; x++) {
    const t   = (x + y) / (SIZE * 2);           // 0..1 diagonal
    const idx = (SIZE * y + x) * 4;
    png.data[idx]     = Math.round(from.r + (to.r - from.r) * t);
    png.data[idx + 1] = Math.round(from.g + (to.g - from.g) * t);
    png.data[idx + 2] = Math.round(from.b + (to.b - from.b) * t);
    png.data[idx + 3] = 255;
  }
}

// Agrega un $ blanco grande en el centro (píxeles manuales para el símbolo)
function drawRect(x0, y0, w, h) {
  for (let y = y0; y < y0 + h; y++) {
    for (let x = x0; x < x0 + w; x++) {
      if (x < 0 || x >= SIZE || y < 0 || y >= SIZE) continue;
      const idx = (SIZE * y + x) * 4;
      png.data[idx]     = 255;
      png.data[idx + 1] = 255;
      png.data[idx + 2] = 255;
      png.data[idx + 3] = 255;
    }
  }
}

// $ — dibujado con rectángulos blancos (cx=512, cy=512, escala ~280px)
const cx = 512, cy = 512, s = 130;
// barra vertical central
drawRect(cx - 14, cy - s * 1.3, 28, s * 2.6);
// arco superior
drawRect(cx - s * 0.7, cy - s * 1.0, s * 1.4, 26);
drawRect(cx - s * 0.7, cy - s * 0.5, s * 1.4, 26);
drawRect(cx - s * 0.7, cy - s * 1.0, 26, s * 0.5 + 26);
drawRect(cx + s * 0.7 - 26, cy - s * 1.0, 26, s * 0.35);
// arco inferior
drawRect(cx - s * 0.7, cy + s * 0.1, s * 1.4, 26);
drawRect(cx - s * 0.7, cy + s * 0.6, s * 1.4, 26);
drawRect(cx + s * 0.7 - 26, cy + s * 0.1, 26, s * 0.5 + 26);
drawRect(cx - s * 0.7, cy + s * 0.25, 26, s * 0.35);

const outDir = path.join(__dirname, '..', 'assets');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir);

const buffer = PNG.sync.write(png);
fs.writeFileSync(path.join(outDir, 'icon.png'), buffer);
console.log('✅  assets/icon.png generado (1024x1024)');
