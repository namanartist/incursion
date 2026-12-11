import { ChapterId } from '@/types/hackathon';

const characterAssetModules = import.meta.glob<string>(
  '/src/assets/characters/*.{png,jpg,jpeg,webp,avif}',
  { eager: true, import: 'default' }
);

const CHARACTER_IMAGE_MAP: Partial<Record<ChapterId, string>> = {};

for (const [assetPath, url] of Object.entries(characterAssetModules)) {
  const match = assetPath.match(/\/([^/]+)\.(png|jpe?g|webp|avif)$/i);
  if (match) {
    CHARACTER_IMAGE_MAP[match[1].toLowerCase() as ChapterId] = url;
  }
}

export function getCharacterImage(id: ChapterId): string | undefined {
  return CHARACTER_IMAGE_MAP[id];
}
