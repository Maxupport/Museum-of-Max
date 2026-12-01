import 'server-only';
import { unstable_cache, revalidateTag } from 'next/cache';
import { prisma } from '@/lib/prisma';

export const PUBLIC_CONTENT_TAG = 'museum-public-content-v1';
// 發布、編輯或隱藏後主動失效；沒有內容變動時不按每個訪客重新喚醒 DB。
export const PUBLIC_CONTENT_TTL = 86400;
function cacheRows<T extends object>(name: string, load: () => Promise<T[]>) {
  const cached = unstable_cache(async () => {
    console.info('[PublicContentCache] miss ' + name);
    return load();
  }, ['museum-public-v1', name], { revalidate: PUBLIC_CONTENT_TTL, tags: [PUBLIC_CONTENT_TAG] });
  return async (): Promise<T[]> => (await cached()).map(value => {
    const row = { ...value } as T & Record<string, unknown>;
    // Data Cache JSON 讀回日期為字串，保留既有伺服器頁面的 Date 契約。
    for (const key of ['createdAt', 'updatedAt']) {
      const date = row[key];
      if (date != null) (row as Record<string, unknown>)[key] = new Date(date instanceof Date ? date.getTime() : String(date));
    }
    return row;
  });
}
export const publicArticles = cacheRows('articles', () => prisma.writingsItem.findMany({ where: { isHidden: false }, orderBy: [{ isPinned: 'desc' }, { order: 'asc' }, { createdAt: 'desc' }] }));
export const publicNovels = cacheRows('novels', () => prisma.novel.findMany({ orderBy: { order: 'asc' } }));
export const publicMusic = cacheRows('music', () => prisma.musicItem.findMany({ orderBy: [{ createdAt: 'desc' }, { order: 'asc' }] }));
export const publicCareer = cacheRows('career', () => prisma.careerItem.findMany({ orderBy: [{ createdAt: 'desc' }, { order: 'asc' }] }));
export const publicVenture = cacheRows('venture', () => prisma.ventureItem.findMany({ orderBy: [{ createdAt: 'desc' }, { order: 'asc' }] }));
export async function publicNovel(id: string) {
  const [novels, articles] = await Promise.all([publicNovels(), publicArticles()]);
  const novel = novels.find(item => item.id === id || item.title === id);
  if (!novel) return null;
  const chapters = articles.filter(item => item.category === '小說' && item.topic === novel.title).sort((a, b) => a.order - b.order);
  return { ...novel, chapters, totalChapters: chapters.length };
}
const publicIllustrationMappings = unstable_cache(async () => {
  const chapters = (await publicArticles()).filter(item => item.category === '小說');
  console.info('[PublicContentCache] miss illustration-mappings');
  return prisma.siteSetting.findMany({ where: { key: { in: chapters.map(item => `novel-illustration:v1:${item.id}`) } }, select: { key: true, value: true } });
}, ['museum-public-illustration-mappings-v2'], { revalidate: PUBLIC_CONTENT_TTL, tags: [PUBLIC_CONTENT_TAG] });
export async function publicIllustrationMapping(chapterId: string) {
  if (!(await publicArticles()).some(item => item.id === chapterId && item.category === '小說')) return null;
  const row = (await publicIllustrationMappings()).find(item => item.key === `novel-illustration:v1:${chapterId}`);
  return row ? JSON.parse(row.value) as { pathname?: string } : null;
}
export function invalidatePublicContent() {
  // expire:0 必須立即失效，隱藏／刪除的文章不得以 stale-while-revalidate 繼續公開。
  revalidateTag(PUBLIC_CONTENT_TAG, { expire: 0 });
}
