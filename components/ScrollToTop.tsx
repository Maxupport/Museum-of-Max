'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

if (typeof window !== 'undefined' && 'scrollRestoration' in window.history) {
  window.history.scrollRestoration = 'manual';
}

export default function ScrollToTop() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === 'undefined') return;

    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }

    // 若為六大展區錨點或參數，交由展覽大廳處理滾動定位，避免被強制拉到最頂部
    const isGalleriesTarget =
      window.location.search.includes('section=galleries') ||
      window.location.hash.includes('galleries-section');

    // Keep native deep-link positioning for the public insurance overview.
    const isInsuranceTarget = pathname === '/insurance-checkup' &&
      /^#(?:life-stages|talk|age-(?:0-5|6-18|19-34|35-44|45-65|66-plus)(?:--[a-z0-9-]+)?)$/.test(window.location.hash);

    if (isGalleriesTarget || isInsuranceTarget) {
      return;
    }

    const scrollToZero = () => {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    };

    // 立即置頂
    scrollToZero();

    // 透過 requestAnimationFrame 在下一幀確認置頂
    const rafId = requestAnimationFrame(scrollToZero);

    // 透過延遲定時器防止非同步資料或圖片載入導致的版面位移
    const t1 = setTimeout(scrollToZero, 50);
    const t2 = setTimeout(scrollToZero, 150);
    const t3 = setTimeout(scrollToZero, 350);
    const t4 = setTimeout(scrollToZero, 600);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [pathname]);

  return null;
}
