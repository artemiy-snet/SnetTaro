// Збирає папку www/ для Android-застосунку з файлів сайту в корені репозиторію.
// Сам сайт (index.html у корені) не змінюється: шар сумісності з нативними
// плагінами додається лише в копію www/index.html.
import { cpSync, mkdirSync, rmSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'www');

const FILES = [
  'index.html', 'manifest.json', 'privacy.html',
  'icon-192.png', 'icon-512.png', 'icon-512-maskable.png',
  'spread-music.mp3', 'spread-music-2.mp3',
];
const DIRS = ['cards', 'stress', 'i18n', 'palm', 'start'];

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
for (const f of FILES) {
  if (!existsSync(join(root, f))) throw new Error(`Немає файлу ${f}`);
  cpSync(join(root, f), join(out, f));
}
for (const d of DIRS) cpSync(join(root, d), join(out, d), { recursive: true });

// Ядро Capacitor (без бандлера) і наш шар сумісності.
cpSync(join(root, 'node_modules/@capacitor/core/dist/capacitor.js'), join(out, 'capacitor.js'));
cpSync(join(root, 'android-shim/native-shim.js'), join(out, 'native-shim.js'));

// Канал поширення: 'apk' (сайт/GitHub) або 'play' (Google Play). Від нього залежить кнопка «Оновити застосунок».
const dist = process.env.SNET_DIST === 'play' ? 'play' : 'apk';
const indexPath = join(out, 'index.html');
let html = readFileSync(indexPath, 'utf8');
const marker = '<meta charset="utf-8"/>';
if (!html.includes(marker)) throw new Error('Не знайшов <meta charset> в index.html');
html = html.replace(marker,
  `${marker}\n<script>window.SNET_DIST=${JSON.stringify(dist)};</script>\n<script src="capacitor.js"></script>\n<script src="native-shim.js"></script>`);
writeFileSync(indexPath, html);

console.log(`www/ готова (SNET_DIST=${dist})`);
