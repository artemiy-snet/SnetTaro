/* Перевірка перекладів SnetTaro.
   Запуск:  cd tools && npm install && node i18n-check.mjs [--export]
   — збирає всі рядки для перекладу з index.html: t('…'), T`…` і статичний текст HTML;
   — для кожного i18n/<мова>.js показує відсутні й зайві ключі, розбіжності {0}-плейсхолдерів і HTML-тегів;
   — з --export пише i18n/source-uk.json (ключ → український текст) як вихідний файл для перекладачів.
   Ключ = 'k' + FNV-1a(український рядок) у base36 — та сама функція, що й i18nId() в index.html. */
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath } from 'url';
import * as acorn from 'acorn';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const CYR = /[А-Яа-яІіЇїЄєҐґ]/;

function i18nId(s) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return 'k' + (h >>> 0).toString(36); }

const keys = new Map(); // id -> uk
const add = (s) => {
  const id = i18nId(s);
  if (keys.has(id) && keys.get(id) !== s) throw new Error('Колізія хешу: ' + id + '\n' + s + '\n' + keys.get(id));
  keys.set(id, s);
};

/* 1. скрипти */
const scriptRe = /<script>([\s\S]*?)<\/script>/g;
let m;
while ((m = scriptRe.exec(html))) {
  const ast = acorn.parse(m[1], { ecmaVersion: 'latest', sourceType: 'script' });
  (function walk(n) {
    if (!n || typeof n.type !== 'string') return;
    if (n.type === 'CallExpression' && n.callee.type === 'Identifier' && n.callee.name === 't' && n.arguments[0] && n.arguments[0].type === 'Literal' && typeof n.arguments[0].value === 'string') add(n.arguments[0].value);
    if (n.type === 'TaggedTemplateExpression' && n.tag.type === 'Identifier' && n.tag.name === 'T') {
      const q = n.quasi.quasis.map(x => x.value.cooked);
      let k = q[0]; for (let i = 1; i < q.length; i++) k += '{' + (i - 1) + '}' + q[i];
      add(k);
    }
    for (const k of Object.keys(n)) { const v = n[k]; if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v.type === 'string') walk(v); }
  })(ast);
}

/* 2. статичний HTML (як translateStatic: текстові вузли + placeholder/title/aria-label) */
const body = html.slice(html.indexOf('<body>'), html.lastIndexOf('</body>')).replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '');
body.replace(/>([^<]+)</g, (_, txt) => { const k = txt.trim(); if (k && CYR.test(k)) add(k); return _; });
body.replace(/\s(?:placeholder|title|aria-label)="([^"]*)"/g, (_, v) => { if (CYR.test(v)) add(v); return _; });

console.log(`Рядків для перекладу: ${keys.size}`);
if (process.argv.includes('--export')) {
  const out = {}; for (const [id, s] of keys) out[id] = s;
  fs.writeFileSync(path.join(ROOT, 'i18n', 'source-uk.json'), JSON.stringify(out, null, 1) + '\n');
  console.log('Записано i18n/source-uk.json');
}

/* 3. файли перекладів */
const tags = s => (s.match(/<\/?[a-z][a-z0-9]*/gi) || []).map(x => x.toLowerCase()).sort().join(' ');
const phs = s => (s.match(/\{\d+\}/g) || []).sort().join(' ');
let bad = 0;
for (const f of fs.readdirSync(path.join(ROOT, 'i18n')).filter(f => /^[a-z]{2}\.js$/.test(f))) {
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'i18n', f), 'utf8'), ctx);
  const dict = (ctx.window.SNET_I18N || {}).s || {};
  const missing = [...keys.keys()].filter(id => !(id in dict));
  const extra = Object.keys(dict).filter(id => !keys.has(id));
  const mism = [];
  for (const [id, uk] of keys) {
    if (!(id in dict)) continue;
    if (phs(uk) !== phs(dict[id])) mism.push(`  ${id} плейсхолдери: «${uk.slice(0, 70)}»`);
    else if (tags(uk) !== tags(dict[id])) mism.push(`  ${id} теги: «${uk.slice(0, 70)}»`);
    else if (CYR.test(dict[id])) mism.push(`  ${id} лишилась кирилиця: «${dict[id].slice(0, 70)}»`);
  }
  console.log(`\n${f}: перекладено ${keys.size - missing.length}/${keys.size}, зайвих ${extra.length}, розбіжностей ${mism.length}`);
  missing.slice(0, 40).forEach(id => console.log(`  відсутній ${id}: «${keys.get(id).slice(0, 80).replace(/\n/g, ' ')}»`));
  if (missing.length > 40) console.log(`  … і ще ${missing.length - 40}`);
  extra.slice(0, 20).forEach(id => console.log(`  зайвий ${id}`));
  mism.forEach(l => console.log(l));
  bad += missing.length + mism.length;
}
process.exitCode = bad ? 1 : 0;
