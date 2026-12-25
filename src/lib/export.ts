import { buildCrosshairSvg, slugify, type CrosshairConfig } from './crosshair';

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = 'noopener';
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function exportSvg(config: CrosshairConfig, name: string, size = 1024): void {
  const svg = buildCrosshairSvg(config, { idPrefix: 'export', size });
  const blob = new Blob([`<?xml version="1.0" encoding="UTF-8"?>\n${svg}`], {
    type: 'image/svg+xml;charset=utf-8',
  });
  triggerDownload(blob, `crossair-${slugify(name)}.svg`);
}

export async function exportPng(config: CrosshairConfig, name: string, size = 1024): Promise<void> {
  const svg = buildCrosshairSvg(config, { idPrefix: 'export', size });
  const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

  const image = new Image();
  image.decoding = 'async';
  await new Promise<void>((resolve, reject) => {
    image.onload = () => resolve();
    image.onerror = () => reject(new Error('Das SVG konnte nicht gerendert werden.'));
    image.src = dataUrl;
  });

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas wird von diesem System nicht unterstützt.');
  context.clearRect(0, 0, size, size);
  context.drawImage(image, 0, 0, size, size);

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('PNG konnte nicht erstellt werden.');
  triggerDownload(blob, `crossair-${slugify(name)}-${size}px.png`);
}
