'use client';

import { useEffect, useRef, useSyncExternalStore, type KeyboardEvent, type ReactNode } from 'react';
import styles from './page.module.css';

type StageTab = { id: string; age: string; name: string; panel: ReactNode };
function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  window.addEventListener('popstate', onChange);
  return () => { window.removeEventListener('hashchange', onChange); window.removeEventListener('popstate', onChange); };
}
const getHash = () => window.location.hash;
const getServerHash = () => '';

export default function AgeTabs({ stages }: { stages: StageTab[] }) {
  const hash = useSyncExternalStore(subscribe, getHash, getServerHash);
  const activeIndex = Math.max(0, stages.findIndex(stage => hash === `#${stage.id}` || hash.startsWith(`#${stage.id}--`)));
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (!hash.startsWith('#age-')) return;
    const raf = requestAnimationFrame(() => {
      const target = document.getElementById(hash.slice(1));
      target?.scrollIntoView({ block: 'start', behavior: 'instant' });
    });
    return () => cancelAnimationFrame(raf);
  }, [hash]);

  function select(index: number, focus = false) {
    const target = `#${stages[index].id}`;
    if (window.location.hash !== target) {
      window.history.pushState(null, '', target);
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    }
    if (focus) buttons.current[index]?.focus({ preventScroll: true });
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number;
    switch (event.key) {
      case 'ArrowRight': next = (index + 1) % stages.length; break;
      case 'ArrowLeft': next = (index - 1 + stages.length) % stages.length; break;
      case 'Home': next = 0; break;
      case 'End': next = stages.length - 1; break;
      default: return;
    }
    event.preventDefault();
    select(next, true);
  }

  return <>
    <div className={styles.ageNav} role="tablist" aria-label="選擇年齡，閱讀完整保險健診說明">
      {stages.map((stage, index) => <button type="button" role="tab" key={stage.id} id={`tab-${stage.id}`} aria-controls={stage.id} aria-selected={index === activeIndex} tabIndex={index === activeIndex ? 0 : -1} ref={element => { buttons.current[index] = element; }} onClick={() => select(index)} onKeyDown={event => onKeyDown(event, index)}><span>{stage.age}</span><small>{stage.name}保障筆記</small></button>)}
    </div>
    <p className={styles.tabHint}>點選年齡，展開這個階段的完整說明。也可以把目前網址直接分享給家人。</p>
    {stages.map((stage, index) => <div key={stage.id} id={stage.id} role="tabpanel" aria-labelledby={`tab-${stage.id}`} tabIndex={0} hidden={index !== activeIndex} className={styles.stagePanel}>{stage.panel}</div>)}
    <noscript><p className={styles.finePrint}>請開啟 JavaScript 使用年齡頁籤；六組內容與來源也可從頁尾的參考連結閱讀。</p></noscript>
  </>;
}
