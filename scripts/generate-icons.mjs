import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import pngToIco from 'png-to-ico';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const buildDir = path.join(root, 'build');
const publicDir = path.join(root, 'public');

fs.mkdirSync(buildDir, { recursive: true });
fs.mkdirSync(publicDir, { recursive: true });

const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="bg" x1="60" y1="36" x2="452" y2="488" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#131d3b"/>
      <stop offset="0.55" stop-color="#0a1022"/>
      <stop offset="1" stop-color="#05070f"/>
    </linearGradient>
    <radialGradient id="innerGlow" cx="0.5" cy="0.44" r="0.62">
      <stop offset="0" stop-color="#35f2ff" stop-opacity="0.22"/>
      <stop offset="0.55" stop-color="#5a6dff" stop-opacity="0.07"/>
      <stop offset="1" stop-color="#05070f" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="stroke" x1="86" y1="72" x2="426" y2="446" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#43f3ff"/>
      <stop offset="0.5" stop-color="#6b86ff"/>
      <stop offset="1" stop-color="#ff3fd8"/>
    </linearGradient>
    <radialGradient id="core" cx="0.38" cy="0.32" r="0.75">
      <stop offset="0" stop-color="#ffffff"/>
      <stop offset="0.6" stop-color="#a9f8ff"/>
      <stop offset="1" stop-color="#67b7ff"/>
    </radialGradient>
    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="14" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
    <filter id="softGlow" x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur stdDeviation="9" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
    <filter id="drop" x="-20%" y="-20%" width="140%" height="150%">
      <feDropShadow dx="0" dy="14" stdDeviation="14" flood-color="#000000" flood-opacity="0.55"/>
    </filter>
  </defs>

  <rect x="22" y="22" width="468" height="468" rx="116" fill="url(#bg)" filter="url(#drop)"/>
  <rect x="30" y="30" width="452" height="452" rx="108" fill="url(#innerGlow)"/>
  <rect x="30" y="30" width="452" height="452" rx="108" fill="none" stroke="url(#stroke)" stroke-opacity="0.72" stroke-width="7"/>

  <g fill="none" stroke="url(#stroke)" stroke-linecap="round">
    <circle cx="256" cy="256" r="148" stroke-width="20" stroke-dasharray="162 74" transform="rotate(-32 256 256)" opacity="0.95"/>
    <circle cx="256" cy="256" r="96" stroke-width="3" opacity="0.28"/>
    <path d="M142 142 L174 174 M370 142 L338 174 M370 370 L338 338 M142 370 L174 338" stroke="#8cf5ff" stroke-width="11" opacity="0.62"/>
  </g>

  <g filter="url(#softGlow)" fill="none" stroke="url(#stroke)" stroke-width="28" stroke-linecap="round" opacity="0.55">
    <path d="M256 78 V162 M256 350 V434 M78 256 H162 M350 256 H434"/>
  </g>

  <g fill="none" stroke="url(#stroke)" stroke-width="28" stroke-linecap="round">
    <path d="M256 78 V162 M256 350 V434 M78 256 H162 M350 256 H434"/>
  </g>

  <circle cx="256" cy="256" r="50" fill="#0a1122" opacity="0.55"/>
  <circle cx="256" cy="256" r="36" fill="url(#core)" filter="url(#glow)"/>
  <circle cx="256" cy="256" r="48" fill="none" stroke="#b9fbff" stroke-opacity="0.45" stroke-width="3"/>
</svg>`;

fs.writeFileSync(path.join(publicDir, 'favicon.svg'), iconSvg, 'utf8');

async function png(size, outFile) {
  await sharp(Buffer.from(iconSvg), { density: 300 })
    .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile(outFile);
}

await Promise.all([
  png(512, path.join(buildDir, 'icon.png')),
  png(512, path.join(publicDir, 'icon-512.png')),
  png(192, path.join(publicDir, 'icon-192.png')),
  png(64, path.join(publicDir, 'favicon-64.png')),
]);

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'crossair-ico-'));
const icoSizes = [16, 24, 32, 48, 64, 128, 256];
const icoFiles = [];
for (const size of icoSizes) {
  const file = path.join(tmpDir, `icon-${size}.png`);
  await png(size, file);
  icoFiles.push(file);
}
const icoBuffer = await pngToIco(icoFiles);
fs.writeFileSync(path.join(buildDir, 'icon.ico'), icoBuffer);
fs.rmSync(tmpDir, { recursive: true, force: true });

const manifest = {
  name: 'Cross Air X Evolution 3D',
  short_name: 'Cross Air X',
  description:
    'Crosshair-Studio mit 3D-Aim-Arena, Presets, PNG-Export und durchsichtigem Desktop-Overlay.',
  start_url: './',
  scope: './',
  display: 'standalone',
  orientation: 'any',
  background_color: '#05060c',
  theme_color: '#05060c',
  lang: 'de',
  categories: ['games', 'utilities', 'productivity'],
  icons: [
    { src: './icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: './icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: './icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
};
fs.writeFileSync(path.join(publicDir, 'manifest.webmanifest'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');

console.log('Icons erstellt: build/icon.png, build/icon.ico, public/favicon.svg, public/icon-192.png, public/icon-512.png');
console.log('Manifest erstellt: public/manifest.webmanifest');
