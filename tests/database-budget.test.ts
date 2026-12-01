import { afterEach, describe, expect, it, vi } from 'vitest';
import { databaseAnalyticsEnabled, dailyNewsletterBatchesEnabled, newsletterBatchSlot } from '@/lib/database-budget';
afterEach(() => vi.unstubAllEnvs());
describe('資料庫免費額度預算', () => {
  it('預設停用流量寫入並採每日批次', () => {
    vi.stubEnv('DATABASE_ANALYTICS_ENABLED', ''); vi.stubEnv('NEWSLETTER_BATCH_MODE', '');
    expect(databaseAnalyticsEnabled()).toBe(false); expect(dailyNewsletterBatchesEnabled()).toBe(true);
  });
  it.each([
    ['2026-12-01T16:04:59Z', null], ['2026-12-01T16:05:00Z', '2026-12-02:night'],
    ['2026-12-01T16:34:59Z', '2026-12-02:night'], ['2026-12-01T16:35:00Z', null],
    ['2026-12-01T00:29:59Z', null], ['2026-12-01T00:30:00Z', '2026-12-01:morning'],
    ['2026-12-01T00:59:59Z', '2026-12-01:morning'], ['2026-12-01T01:00:00Z', null],
  ])('依台灣時區限制執行視窗 %s', (date, slot) => expect(newsletterBatchSlot(new Date(date))).toBe(slot));
});
