#!/usr/bin/env node
// بيولّد نسخ WebP و AVIF من صور assets/img في assets/img/opt/ من غير ما يلمس الأصل.
// مفيش أي خدمة مدفوعة: sharp مفتوح المصدر وبيشتغل على الجهاز.
import { readdir, mkdir, stat } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const SRC = 'assets/img';
const OUT = path.join(SRC, 'opt');

await mkdir(OUT, { recursive: true });

const files = (await readdir(SRC)).filter((f) => /\.(jpe?g|png)$/i.test(f));
if (!files.length) {
  console.log('مفيش صور JPG/PNG في assets/img.');
  process.exit(0);
}

let before = 0;
let afterWebp = 0;
let afterAvif = 0;
console.log('صورة'.padEnd(24) + 'أصل'.padStart(9) + 'WebP'.padStart(9) + 'AVIF'.padStart(9));

for (const f of files) {
  const src = path.join(SRC, f);
  const base = path.parse(f).name;
  const img = sharp(src);
  const meta = await img.metadata();

  const webpPath = path.join(OUT, `${base}.webp`);
  const avifPath = path.join(OUT, `${base}.avif`);
  await sharp(src).webp({ quality: 78, effort: 5 }).toFile(webpPath);
  await sharp(src).avif({ quality: 50, effort: 5 }).toFile(avifPath);

  const [orig, webp, avif] = await Promise.all([stat(src), stat(webpPath), stat(avifPath)]);
  before += orig.size;
  afterWebp += webp.size;
  afterAvif += avif.size;

  const kb = (n) => `${Math.round(n / 1024)} KB`;
  console.log(
    f.padEnd(24) +
      kb(orig.size).padStart(9) +
      kb(webp.size).padStart(9) +
      kb(avif.size).padStart(9) +
      `   (${meta.width}x${meta.height})`,
  );
}

const pct = (a, b) => `${Math.round((1 - b / a) * 100)}%`;
console.log(
  `\nالإجمالي: ${Math.round(before / 1024)} KB أصل → ` +
    `WebP ${Math.round(afterWebp / 1024)} KB (وفر ${pct(before, afterWebp)})، ` +
    `AVIF ${Math.round(afterAvif / 1024)} KB (وفر ${pct(before, afterAvif)})`,
);
console.log(`النسخ الجديدة في ${OUT}/ — الأصل زي ما هو.`);
