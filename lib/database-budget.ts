// 預設採每日批次與停用非必要流量寫入；不影響登入、訂閱及退訂。
export function databaseAnalyticsEnabled() { return process.env.DATABASE_ANALYTICS_ENABLED === 'true'; }
export function dailyNewsletterBatchesEnabled() { return process.env.NEWSLETTER_BATCH_MODE !== 'false'; }

// 台灣時間：日報批次 00:05–00:35、連載批次 08:30–09:00。
// Google nearMinute 有約十五分鐘誤差，故提供窄視窗且由 Google 每日槽位防重。
export function newsletterBatchSlot(now = new Date()): string | null {
  const taipei = new Date(now.getTime() + 8 * 3600000);
  const minute = taipei.getUTCHours() * 60 + taipei.getUTCMinutes();
  const slot = minute >= 5 && minute < 35 ? 'night' : minute >= 510 && minute < 540 ? 'morning' : null;
  return slot ? `${taipei.toISOString().slice(0, 10)}:${slot}` : null;
}
