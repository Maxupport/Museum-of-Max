export const INSURANCE_CHECKUP_URL = 'https://museum-of-max.vercel.app/insurance-checkup';
export const INSURANCE_CONTACT_EMAIL = 'maxupport@gmail.com';
export const INSURANCE_INSTAGRAM_URL = 'https://www.instagram.com/maxupport/';

export function insuranceEmailHref(stage?: string) {
  const subject = `想和 Max 聊聊${stage ? ` ${stage}的` : ''}保險健診`;
  const body = `Hi Max，\n\n我看了你的全年齡保險健診整理。\n${stage ? `我想聊的階段：${stage}\n` : ''}我現在最想弄清楚的是：\n\n`;
  return `mailto:${INSURANCE_CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export interface InsuranceLifeStage {
  id: string;
  age: string;
  label: string;
  title: string;
  intro: string;
  focus: string;
  checks: string[];
  reminder: string;
  question: string;
  articleId: string;
}

// Article IDs are filled from the six records created through the Museum admin API.
// Keep each article's ID stable when Max replaces its initial URL-only body.
export const insuranceLifeStages: InsuranceLifeStage[] = [
  {
    id: 'age-0-5', age: '0–5 歲', label: '孩子剛來，生活重新排隊',
    title: '照顧孩子，也別忘了照顧大人。',
    intro: '孩子出生後，想把最好的都留給他，很自然。只是奶粉、托育、睡眠，已經一件件在排隊了。保險這一題，我會想先陪你看看：孩子需要照顧時，家裡能不能從容一點。',
    focus: '孩子的醫療準備，以及照顧者的時間與收入。',
    checks: ['先翻出孩子現有的醫療與意外保障，看看住院、手術、門診分別怎麼約定。', '把陪病請假、交通與照顧安排放進預算；這些支出未必都能靠保險支應。', '也看一下主要照顧者與家庭經濟來源的準備，別把所有預算都集中在孩子身上。'],
    reminder: '我知道，新手爸媽已經有太多功課。先把目前有什麼、少什麼寫下來就好，不必今天就把未來二十年的題目一起答完。',
    question: '如果孩子需要你陪在身邊，家裡誰能幫忙？工作和生活費要怎麼安排？', articleId: 'cmxfvwjin000007jxq04rir8l',
  },
  {
    id: 'age-6-18', age: '6–18 歲', label: '孩子長大，生活半徑也變大',
    title: '他在探索世界，你也需要一點餘裕。',
    intro: '開始上學、參加社團、騎車、運動，孩子會有越來越多自己的行程。我們當然沒辦法一路跟著，倒是可以趁這個時候，把家裡的保障資料整理一次。',
    focus: '既有醫療、意外與學生保障之間，哪些地方有接上。',
    checks: ['確認學生團體保險、家庭原有保單各自的範圍與期間，別只記得「學校有保」。', '核對運動、通學或活動相關的意外保障與限制，也把日常安全習慣一起顧好。', '看看兒時買的保障是否仍符合現在的生活，家庭預算也留一點彈性。'],
    reminder: '孩子長高，鞋子會換；保單倒是很容易一直留在抽屜。找個不趕時間的晚上翻一翻，就已經是很實際的開始。',
    question: '學校、家裡各準備了什麼？真有事情時，誰知道保單和聯絡資料放在哪？', articleId: 'cmxfvwk84000107jxiyjb5nbv',
  },
  {
    id: 'age-19-34', age: '19–34 歲', label: '開始賺錢，也開始做自己的決定',
    title: '預算不多，更值得慢慢選。',
    intro: '剛工作想存錢，換工作又想留點退路，偶爾還想對自己好一點。這些都很合理。保費也要放進這份生活預算裡，選一個你能長期負擔的安排。',
    focus: '能持續負擔的保障，以及工作變動時的現金準備。',
    checks: ['先盤點醫療與意外保障，再依責任、預算討論重大傷病或癌症等準備。', '如果有家人靠你的收入生活、共同負債或房貸，再把壽險責任一起算進來。', '核對公司團保離職後是否還有效，接案或轉職期間也要留好生活預備金。'],
    reminder: '不用因為朋友都買了，就急著買一樣的。你現在最在意哪件事、每個月能留多少，比一張看起來很完整的清單更值得先聊。',
    question: '如果有一段時間不能工作，你手上的錢，能不能讓你先安心休息？', articleId: 'cmxfvwkxi000207jx29w0zaq1',
  },
  {
    id: 'age-35-44', age: '35–44 歲', label: '工作、孩子、爸媽，都在心上',
    title: '常常替大家想，也替自己留一份準備。',
    intro: '白天忙工作，晚上忙家裡，偶爾還要處理爸媽的一通電話。到了這個階段，我比較想問你的，是這個家有哪些事情正在靠你撐著，以及你需要什麼支援。',
    focus: '家庭責任、收入中斷與照顧安排。',
    checks: ['列出房貸、必要生活費、孩子與父母的支出，分清楚短期與長期責任。', '把已有的醫療、重大傷病、癌症及壽險保障放在同一張清單上，核對給付條件與可用資源。', '討論誰能接手照顧、哪些錢能動用，也看看保費是否讓現在的生活太緊。'],
    reminder: '「我先撐一下」我也很熟。但有些準備，可以在還有精神的時候慢慢做。先找出一個最擔心的缺口，我們就從那裡開始。',
    question: '如果你需要暫停工作，家裡有哪些支出還會照常來？誰能和你一起接住？', articleId: 'cmxfvwlmq000307jx0bhtx8o1',
  },
  {
    id: 'age-45-65', age: '45–65 歲', label: '責任在轉換，自己的日子也要顧',
    title: '準備退休，也整理一路帶到現在的保障。',
    intro: '孩子可能慢慢獨立，爸媽可能更需要照顧；你也開始想，接下來的生活想怎麼過。以前適合的安排，值得拿出來對照一下現在的責任和未來的現金流。',
    focus: '保障延續、保費負擔與退休生活的銜接。',
    checks: ['確認保障能延續到什麼時候、續保與費率如何約定，別只看當年的保費。', '把照護、醫療與退休生活費分開盤點，思考需要的協助從哪裡來。', '調整舊保單前，先了解現有權益、新契約的核保與等待期，避免保障銜接出現空檔。'],
    reminder: '到了這個年紀，想替家裡多留一點很正常。我還是會雞婆問一句：那你自己的生活，有沒有也留一份？',
    question: '退休後收入的樣子變了，這份保費還適合嗎？原有保障會不會在某個年齡結束？', articleId: 'cmxfvwmbw000407jx5h2vd0oz',
  },
  {
    id: 'age-66-plus', age: '66 歲以上', label: '好好生活，準備有人能一起用得上',
    title: '把安排說清楚，讓自己和家人都少一點猜。',
    intro: '這時候談保險，我想先陪你把已有的東西看懂，再看看生活裡還需要哪些支持。醫療、照顧、可動用的錢，以及你希望怎麼被照顧，都值得慢慢說清楚。',
    focus: '既有保障的使用方式，以及醫療與照護的實際支援。',
    checks: ['整理仍有效的保單、保險公司與聯絡窗口，讓可信任的家人知道放在哪裡。', '核對保障範圍、給付條件與契約期間；新增保障則先了解年齡、健康與核保限制。', '討論照顧人力、醫療與生活費的安排，也尊重本人對生活的選擇。'],
    reminder: '先別急著替長輩做完所有決定。坐下來問問「你希望怎麼安排」，有時候比再增加一份保障，更能讓一家人安心。',
    question: '有需要時，誰知道該找誰、文件在哪裡？這個安排，是你自己也喜歡的嗎？', articleId: 'cmxfvwn0y000507jxk7aqz2ii',
  },
];
