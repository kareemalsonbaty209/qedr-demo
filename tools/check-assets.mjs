#!/usr/bin/env node
// فحص وزن الصور: بيطبع حجم كل صورة وبيحذر لو صورة عدّت 200 كيلوبايت.
// الفشل (exit 1) بيحصل بس لو مجلد الصور كله عدّى الميزانية.
import { readdir, stat } from 'node:fs/promises';
import path from 'node:path';

const DIR = 'assets/img';
const PER_FILE_WARN_KB = 200;
const TOTAL_BUDGET_KB = 3072;

const files = (await readdir(DIR)).filter((f) => /\.(jpe?g|png|webp|avif|gif)$/i.test(f));
if (files.length === 0) {
  console.error(`مفيش صور في ${DIR}`);
  process.exit(1);
}

const rows = [];
for (const f of files) {
  const { size } = await stat(path.join(DIR, f));
  rows.push({ name: f, kb: Math.round(size / 1024) });
}
rows.sort((a, b) => b.kb - a.kb);

const total = rows.reduce((sum, r) => sum + r.kb, 0);
console.log('الصور في assets/img (من الأكبر للأصغر):');
for (const r of rows) {
  const flag = r.kb > PER_FILE_WARN_KB ? '  ← أكبر من الحد المرغوب' : '';
  console.log(`  ${String(r.kb).padStart(5)} KB  ${r.name}${flag}`);
}
console.log(`  ${String(total).padStart(5)} KB  الإجمالي (${files.length} صورة)`);

const heavy = rows.filter((r) => r.kb > PER_FILE_WARN_KB);
if (heavy.length) {
  console.log(
    `\nتحذير: ${heavy.length} صورة أكبر من ${PER_FILE_WARN_KB} KB. ` +
      'شغّل npm run images:optimize عشان تشوف الوفر المتاح.',
  );
}

if (total > TOTAL_BUDGET_KB) {
  console.error(`\nفشل: إجمالي الصور ${total} KB أكبر من الميزانية ${TOTAL_BUDGET_KB} KB.`);
  process.exit(1);
}
