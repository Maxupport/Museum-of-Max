import type { Metadata } from 'next';
import Link from 'next/link';
import { Mail, Camera, Compass, BookOpen, MessageCircle, Check } from 'lucide-react';
import { insuranceLifeStages, insuranceEmailHref, INSURANCE_CHECKUP_URL, INSURANCE_CONTACT_EMAIL, INSURANCE_INSTAGRAM_URL } from '@/lib/insurance-checkup';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: '全年齡保險健診整理｜Max 陪你慢慢想',
  description: '從 0–5 歲到 66 歲以上，陪你依生活責任、家庭預算與既有保障整理保險方向。可以寫信或在 IG 找 Max 聊聊，也歡迎認識更多面向的 Max。',
  alternates: { canonical: INSURANCE_CHECKUP_URL },
  openGraph: { title: '保險這件事，我們慢慢整理。', description: '六個人生階段，一份熱心但不催你的保險健診筆記。', url: INSURANCE_CHECKUP_URL, type: 'website', locale: 'zh_TW' },
};

export default function InsuranceCheckupPage() {
  return (
    <div className={styles.page}>
      <a className={styles.skipLink} href="#life-stages">跳到各年齡層保障整理</a>
      <div className={styles.topline}>
        <span>MAXUPPORT <span className={styles.divider}>/</span> 生活與保障筆記</span>
        <Link href="/" prefetch={false}>認識更多面向的 Max</Link>
      </div>

      <header className={styles.hero}>
        <div>
          <p className={styles.eyebrow}>全年齡保險健診整理</p>
          <h1>保險這件事，<br />我們<span>慢慢整理。</span></h1>
          <p className={styles.heroText}>生活已經夠忙了，保險不必再變成另一份壓力。<br className={styles.desktopBreak} />先看看現在的你，正在照顧誰、承擔什麼，再想想手上的準備。</p>
          <div className={styles.actions}>
            <a className={styles.primary} href="#life-stages">看看我的人生階段</a>
            <a className={styles.secondary} href="#talk">有點疑問，找 Max 聊聊</a>
          </div>
          <p className={styles.smallNote}>不用先懂保險，也不用急著做決定。</p>
        </div>
        <aside className={styles.maxNote}>
          <span className={styles.noteLabel}>MAX 的一點雞婆</span>
          <p>「先別急著問，<br />我還要再買什麼。」</p>
          <div className={styles.noteBody}>我是 Max，一個有點熱心、偶爾忍不住多問兩句的中年人。比起先給你一串保單名稱，我比較想知道：你現在最掛心的，是哪件事？</div>
          <span className={styles.signature}>慢慢聊，先把事情想清楚。<span>Max</span></span>
        </aside>
      </header>

      <section className={styles.start} aria-labelledby="start-title">
        <div><p className={styles.eyebrow}>翻保單以前</p><h2 id="start-title">先問自己這三件事，就好。</h2></div>
        <div className={styles.threeQuestions}>
          <div><span>生活責任</span><h3>誰正在靠我？</h3><p>可能是孩子、爸媽、另一半，也可能是未來的自己。</p></div>
          <div><span>手上資源</span><h3>我已經準備了什麼？</h3><p>存款、既有保單、公司團保，還有能搭把手的人。</p></div>
          <div><span>預算餘裕</span><h3>怎麼安排才過得下去？</h3><p>保費繳得下去，日子也要過得下去。留一點彈性給生活。</p></div>
        </div>
      </section>

      <section id="life-stages" className={styles.stages} aria-labelledby="stages-title">
        <div className={styles.sectionHeading}><div><p className={styles.eyebrow}>從你現在的生活開始</p><h2 id="stages-title">不同年紀，不同的牽掛。</h2></div><p>年齡是入口，生活才是重點。<br />也可以看看家人正在經歷的階段。</p></div>
        <nav className={styles.ageNav} aria-label="選擇年齡階段">
          {insuranceLifeStages.map(stage => <a key={stage.id} href={`#${stage.id}`}><span>{stage.age}</span><small>{stage.label.split('，')[0]}</small></a>)}
        </nav>
        <div className={styles.stageGrid}>
          {insuranceLifeStages.map(stage => (
            <article className={styles.stageCard} id={stage.id} key={stage.id} aria-labelledby={`${stage.id}-title`}>
              <div className={styles.cardTop}><span className={styles.ageBadge}>{stage.age}</span><span>{stage.label}</span></div>
              <h3 id={`${stage.id}-title`}>{stage.title}</h3>
              <p className={styles.intro}>{stage.intro}</p>
              <div className={styles.focus}><span>這個階段，先看</span><p>{stage.focus}</p></div>
              <ul className={styles.checks}>{stage.checks.map(check => <li key={check}><Check size={17} aria-hidden="true" /><span>{check}</span></li>)}</ul>
              <div className={styles.reminder}><span>Max 多問一句</span><p>{stage.reminder}</p></div>
              <details className={styles.details}><summary>留給自己的一個問題</summary><p>{stage.question}</p></details>
              <div className={styles.cardActions}>
                <a href={insuranceEmailHref(stage.age)}><Mail size={16} aria-hidden="true" />跟 Max 聊這個階段</a>
                <Link href={`/museum/finance_insurance/${stage.articleId}`} prefetch={false}><BookOpen size={16} aria-hidden="true" />這一篇的文章位置</Link>
              </div>
              <p className={styles.articleNote}>各年齡專文正在慢慢整理，目前文章先連回這份筆記。</p>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.beforeBuying} aria-labelledby="before-title">
        <p className={styles.eyebrow}>買新的以前，也看看舊的</p>
        <h2 id="before-title">先把手上的準備看懂，<br />常常就能少一點慌張。</h2>
        <div className={styles.beforeGrid}>
          <p>可以先找出保單、記下保障到幾歲、什麼情況給付，以及下一年的保費。看不懂的地方圈起來，帶著問題來聊就好。</p>
          <p>這裡沒有每個人都該買的固定組合。醫療、意外、重大傷病、癌症、壽險與長照各有功能與條件；要放多少預算，得回到你的生活來看。</p>
        </div>
        <div className={styles.finePrint}>小提醒：這份筆記是一般保障觀念的整理，給付、續保與核保仍要看個別契約。調整或終止舊保單前，先確認新舊保障如何銜接；保險無法取代所有的現金與照顧準備。</div>
      </section>

      <section className={styles.contact} id="talk" aria-labelledby="talk-title">
        <div><p className={styles.eyebrow}>不用把問題整理得很漂亮</p><h2 id="talk-title">「Max，我有個問題……」<br />就從這一句開始。</h2><p>想替自己看看、替家人問問，或只是對某個保險名詞有點困惑，都可以找我。先聊你在意的事，不用先做購買決定。</p></div>
        <div className={styles.contactOptions}>
          <a href={insuranceEmailHref()} className={styles.contactLink}><Mail size={22} aria-hidden="true" /><div><strong>寫封信給 Max</strong><span>{INSURANCE_CONTACT_EMAIL}</span><small>開啟你的 Email，先寫下想聊的事。</small></div></a>
          <a href={INSURANCE_INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className={styles.contactLink}><Camera size={22} aria-hidden="true" /><div><strong>在 IG 找 Max</strong><span>@maxupport</span><small>開啟個人頁後，點「訊息」傳給我。</small></div></a>
          <p className={styles.contactNote}><MessageCircle size={16} aria-hidden="true" />先說你的問題就好，證件、病歷或完整保單不用急著傳。</p>
        </div>
      </section>

      <section className={styles.moreMax} aria-labelledby="more-title"><Compass size={30} aria-hidden="true" /><div><p className={styles.eyebrow}>保險以外，也有很多生活</p><h2 id="more-title">你認識的 Max，可以不只這一面。</h2><p>工作裡的思考、創作裡的嘗試，還有一些走過的路，都放在我的博物館裡。歡迎來逛逛，慢慢認識。</p></div><Link href="/" className={styles.secondary} prefetch={false}>認識更多面向的 Max</Link></section>

      <footer className={styles.footer}>
        <div><span>MAXUPPORT / MAX&apos;S MUSEUM</span><span>內容更新：2026.12.09</span></div>
        <details><summary>整理參考與閱讀提醒</summary><p>年齡分組參考錠嵂的保障規劃系列，文字依 Maxupport 的生活觀點重新整理。實際保障須以個別契約及個人情況確認。</p><ul><li><a href="https://www.lawbroker.com.tw/insurance/recommend/age-35-44" target="_blank" rel="noopener noreferrer">年齡保障規劃系列參考</a></li><li><a href="https://law.fsc.gov.tw/LawContent.aspx?id=GL001873" target="_blank" rel="noopener noreferrer">金管會：住院與理賠仍須依契約條件判斷</a></li><li><a href="https://www.foi.org.tw/Article.aspx?Arti=1665&Lang=1&p=2" target="_blank" rel="noopener noreferrer">金融消費評議中心：保險常見問答</a></li></ul></details>
        <a href="#life-stages">回到年齡選單</a>
      </footer>
    </div>
  );
}
