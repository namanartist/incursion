import { ChapterId } from '@/types/hackathon';

const assets = import.meta.glob<string>('/src/assets/characters/*.{png,jpg,jpeg,webp,avif}', { eager: true, import: 'default' });
const originals: Partial<Record<ChapterId, string>> = {};
const optimized: Partial<Record<ChapterId, string>> = {};
const mobile: Partial<Record<ChapterId, string>> = {};
for (const [path, url] of Object.entries(assets)) {
  const match = path.match(/\/([^/]+?)((?:\.mobile)?)\.(png|jpe?g|webp|avif)$/i);
  if (!match) continue;
  const id = match[1].toLowerCase() as ChapterId;
  if (match[2]) mobile[id] = url;
  else if (match[3] === 'webp' || match[3] === 'avif') optimized[id] = url;
  else originals[id] = url;
}
export function getCharacterImage(id: ChapterId) {
  return optimized[id] || originals[id];
}
export function getCharacterImageSrcSet(id: ChapterId) {
  return mobile[id] && optimized[id] ? `${mobile[id]} 480w, ${optimized[id]} 960w` : undefined;
}
const requested = new Set<ChapterId>();
export function preloadCharacterImage(id: ChapterId, priority: 'high' | 'low' = 'low') {
  const url = getCharacterImage(id);
  if (!url || requested.has(id) || typeof Image === 'undefined') return;
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  if (priority === 'low' && (connection?.saveData || /2g/.test(connection?.effectiveType || ''))) return;
  requested.add(id);
  const img = new Image();
  img.fetchPriority = priority;
  img.decoding = 'async';
  img.sizes = '(max-width: 640px) 86vw, 480px';
  const srcset = getCharacterImageSrcSet(id);
  if (srcset) img.srcset = srcset;
  img.onerror = () => requested.delete(id);
  img.src = url;
}
