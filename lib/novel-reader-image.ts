import 'server-only';
import { unstable_cache } from 'next/cache';
import { get } from '@vercel/blob';
import sharp from 'sharp';
import { novelPrivateStoreConfig, isPrivateBlobUrl } from '@/lib/novel-private-store';
import { PUBLIC_CONTENT_TAG, PUBLIC_CONTENT_TTL } from '@/lib/public-content-cache';

// The route checks publication visibility before calling this server-only cache.
// Keep the approved source immutable; cache only a smaller reading rendition.
export const novelReaderImage = unstable_cache(async (pathname: string) => {
  const store = novelPrivateStoreConfig();
  if (!store) return null;
  const result = await get(pathname, { access: 'private', ...store, useCache: false, abortSignal: AbortSignal.timeout(8000) });
  if (!result || result.statusCode !== 200 || !isPrivateBlobUrl(result.blob.url) ||
      !['image/png', 'image/jpeg', 'image/webp'].includes(result.blob.contentType)) return null;
  const input = Buffer.from(await new Response(result.stream).arrayBuffer());
  if (!input.length || input.length > 12 * 1024 * 1024) return null;
  const image = await sharp(input, { limitInputPixels: 24000000 }).rotate()
    .resize({ width: 1200, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
  console.info('[PublicContentCache] miss reader-image');
  return { base64: image.toString('base64'), contentType: 'image/webp' };
}, ['museum-reader-image-webp-v1'], { revalidate: PUBLIC_CONTENT_TTL, tags: [PUBLIC_CONTENT_TAG] });
