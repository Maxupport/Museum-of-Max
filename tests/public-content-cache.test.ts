import { beforeEach, describe, expect, it, vi } from 'vitest';
const mock = vi.hoisted(() => ({ entries: new Map<string, string>(), articles: vi.fn(), novels: vi.fn(), mapping: vi.fn(), invalidation: vi.fn() }));
vi.mock('next/cache', () => ({
  unstable_cache: (load: (...args: unknown[]) => Promise<unknown>, keys: string[]) => async (...args: unknown[]) => {
    const key = JSON.stringify([keys, args]);
    if (!mock.entries.has(key)) mock.entries.set(key, JSON.stringify(await load(...args)));
    return JSON.parse(mock.entries.get(key)!);
  },
  revalidateTag: (...args: unknown[]) => { mock.invalidation(...args); mock.entries.clear(); },
}));
vi.mock('@/lib/prisma', () => ({ prisma: { writingsItem: { findMany: mock.articles }, novel: { findMany: mock.novels }, siteSetting: { findMany: mock.mapping } } }));
import { publicArticles, publicNovel, publicIllustrationMapping, invalidatePublicContent, PUBLIC_CONTENT_TAG } from '@/lib/public-content-cache';
beforeEach(() => { mock.entries.clear(); mock.articles.mockResolvedValue([{ id: 'one', isHidden: false, title: '章一', category: '小說', topic: '作品', order: 1, createdAt: new Date('2026-12-01') }]); mock.novels.mockResolvedValue([{ id: 'book', title: '作品' }]); mock.mapping.mockResolvedValue([{ key: 'novel-illustration:v1:one', value: JSON.stringify({ pathname: 'private/path.png' }) }]); });
describe('公開內容共用快取契約', () => {
  it('跨文章與作品讀取共用一次 DB 查詢，日期仍可序列化', async () => {
    await publicArticles(); const novel = await publicNovel('book'); await publicNovel('作品');
    expect(mock.articles).toHaveBeenCalledOnce(); expect(mock.novels).toHaveBeenCalledOnce();
    expect(novel?.chapters[0].createdAt.toISOString()).toBe('2026-12-01T00:00:00.000Z');
    expect(mock.articles).toHaveBeenCalledWith(expect.objectContaining({ where: { isHidden: false } }));
  });
  it('一次載入公開章圖映射，避免逐章閱讀反覆喚醒資料庫', async () => {
    mock.articles.mockResolvedValue([{id:'one',category:'小說'}, {id:'two',category:'小說'}]);
    await publicIllustrationMapping('one'); await publicIllustrationMapping('two');
    expect(mock.mapping).toHaveBeenCalledOnce();
    expect(mock.mapping).toHaveBeenCalledWith(expect.objectContaining({where:{key:{in:['novel-illustration:v1:one','novel-illustration:v1:two']}}}));
  });
  it('下架失效後下一次讀取不會回傳舊文章或圖片映射', async () => {
    expect(await publicIllustrationMapping('one')).toHaveProperty('pathname');
    mock.articles.mockResolvedValue([]); invalidatePublicContent();
    expect(mock.invalidation).toHaveBeenCalledWith(PUBLIC_CONTENT_TAG, { expire: 0 });
    expect(await publicArticles()).toEqual([]); expect(await publicIllustrationMapping('one')).toBeNull();
  });
});
