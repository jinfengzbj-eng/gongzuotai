import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { MEDIA } from '../../data/media.js';
import { Arrow, BgVideo, Check, EASE, In, Pages, Site, pic, useRouter, useScrolled, useSite, useStatusTone, useToast, yuan } from '../kit.jsx';

/* 一隅书店（演示）：南京城南的小书店。
   官网要让人知道：这周有什么读书会、还剩几个位置；店员在读什么；会员怎么借书。 */

const EVENTS = [
  { id: 'e1', type: '读书会', m: 12, d: 3, w: '周四', time: '19:30–21:30', title: '《浮生六记》共读 · 第三回', host: '店员小周', place: '二楼长桌', cap: 20, left: 6, price: 30, member: 0, photo: 'book-03',
    desc: ['这个月我们在读《浮生六记》，这次读第三卷《坎坷记愁》。没读过前两回也没关系，开场会花十分钟讲讲前情。', '自带书或在店里买都可以；店里有热茶。'] },
  { id: 'e2', type: '新书分享', m: 12, d: 6, w: '周日', time: '14:00–16:00', title: '城南散步：边走边写', host: '本地写作者 阿岚', place: '一楼', cap: 30, left: 2, price: 30, member: 0, photo: 'book-01',
    desc: ['从书店出发，在附近的老街走一小时，回来每人写三百字。', '下雨就改在店里聊。'] },
  { id: 'e3', type: '手作', m: 12, d: 12, w: '周六', time: '15:00–17:00', title: '给旧书做一件书衣', host: '店员小满', place: '二楼长桌', cap: 12, left: 8, price: 68, member: 48, photo: 'book-04',
    desc: ['用牛皮纸和布给你最常翻的那本书做一件书衣，材料我们准备。', '带一本你自己的书来。'] },
  { id: 'e4', type: '读书会', m: 12, d: 21, w: '周一', time: '19:30–21:30', title: '冬至夜读：《呼兰河传》', host: '店员小周', place: '二楼', cap: 20, left: 0, price: 30, member: 0, photo: 'book-02',
    desc: ['冬至这天晚上，一起读萧红的《呼兰河传》。', '名额满了，可以排队候补，有人退出会微信通知你。'] },
];
const BOOKS = [
  { id: 'b1', title: '浮生六记', author: '沈复', cat: '古典', bg: '#8C3B2E', ink: '#F6EBDD', note: '写日常写到让人心软。读书会这个月就在读它。', stock: 3 },
  { id: 'b2', title: '边城', author: '沈从文', cat: '小说', bg: '#2F4A3A', ink: '#EEF1E6', note: '翠翠和渡船。适合一个人的晚上。', stock: 2 },
  { id: 'b3', title: '呼兰河传', author: '萧红', cat: '小说', bg: '#C7A25A', ink: '#2A2216', note: '冬至夜读选的就是它，先读起来。', stock: 1 },
  { id: 'b4', title: '人间草木', author: '汪曾祺', cat: '散文', bg: '#6F8A5B', ink: '#F3F1E4', note: '写花写草写吃的，读完想出门走走。', stock: 4 },
  { id: 'b5', title: '人间词话', author: '王国维', cat: '古典', bg: '#1F2A44', ink: '#E8E4D6', note: '薄薄一本，每晚读两则。', stock: 2 },
  { id: 'b6', title: '城南旧事', author: '林海音', cat: '小说', bg: '#B8755A', ink: '#FBF1E8', note: '店名里的"城南"，有一半是因为这本书。', stock: 2 },
  { id: 'b7', title: '陶庵梦忆', author: '张岱', cat: '古典', bg: '#3D3A5C', ink: '#ECE8F6', note: '张岱写的那些夜游，现在读也不过时。', stock: 1 },
  { id: 'b8', title: '朝花夕拾', author: '鲁迅', cat: '散文', bg: '#E2D3B5', ink: '#2B2418', note: '重读才发现很温柔。', stock: 3 },
];
const evOf = (id) => EVENTS.find((e) => e.id === id);

export default function Books({ preview = false, start = 'home' }) {
  return (
    <Site className="bs" preview={preview}>
      <BooksInner start={start} />
    </Site>
  );
}

function BooksInner({ start }) {
  const router = useRouter({ page: start });
  const [toast, showToast] = useToast();
  const page = router.top.page;
  const pages = {
    home: () => <Home router={router} />,
    events: () => <Events router={router} />,
    event: (t) => <Event key={t._k} ev={evOf(t.id)} router={router} showToast={showToast} />,
    signed: (t) => <Signed router={router} data={t.data} />,
    shelf: () => <Shelf />,
    member: () => <Member showToast={showToast} />,
  };
  return (
    <>
      <Header router={router} page={page} />
      <Pages router={router} render={(t) => pages[t.page](t)} />
      <Footer router={router} />
      {toast}
    </>
  );
}

function Header({ router, page }) {
  const { wide } = useSite();
  const scrolled = useScrolled(20);
  const [menu, setMenu] = useState(false);
  useStatusTone(menu ? 'light' : 'dark');
  const nav = [['events', '读书会'], ['shelf', '店员在读'], ['member', '会员借阅']];
  const to = (p) => { setMenu(false); router.go(p); };
  return (
    <header className={'bs-head' + (scrolled ? ' up' : '') + (menu ? ' menu-on' : '')}>
      <div className="bs-head-in">
        <button type="button" className="bs-logo" onClick={() => { setMenu(false); router.home(); }} aria-label="一隅书店 首页">
          <i aria-hidden="true">隅</i><b>一隅书店</b>
        </button>
        {wide ? (
          <nav className="bs-nav" aria-label="主导航">
            {nav.map(([p, t]) => <button key={p} type="button" className={page === p || (p === 'events' && page === 'event') ? 'on' : ''} onClick={() => to(p)}>{t}</button>)}
            <span className="bs-open"><i />今天开到 22:00</span>
          </nav>
        ) : (
          <button type="button" className="bs-burger" aria-label={menu ? '关闭菜单' : '打开菜单'} aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? '关闭' : '菜单'}</button>
        )}
      </div>
      <AnimatePresence>
        {menu && !wide && (
          <motion.div className="bs-menu" initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.4, ease: EASE }}>
            {[['home', '首页'], ...nav].map(([p, t], i) => (
              <motion.button key={p} type="button" onClick={() => (p === 'home' ? (setMenu(false), router.home()) : to(p))} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.45, ease: EASE, delay: 0.12 + i * 0.05 }}>
                <span>0{i + 1}</span>{t}
              </motion.button>
            ))}
            <p>南京 · 城南 · 每天 10:00–22:00，周一 13:00 开门</p>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

/* ---------------- 首页 ---------------- */
function Home({ router }) {
  const next = EVENTS[0];
  return (
    <>
      <section className="bs-hero">
        <div className="bs-hero-t">
          <motion.span className="bs-kicker" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.15 }}>南京 · 城南 · 晚上十点前都亮着灯</motion.span>
          <h1>
            {['给下班后的人，', '留一盏灯。'].map((t, i) => (
              <span key={t} className="bs-line"><motion.span initial={{ y: '110%' }} animate={{ y: 0 }} transition={{ duration: 0.9, ease: EASE, delay: 0.2 + i * 0.12 }}>{t}</motion.span></span>
            ))}
          </h1>
          <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE, delay: 0.5 }}>两层楼，一万本书，一张能坐二十人的长桌。每周有读书会，会员可以把书借回家。</motion.p>
          <motion.div className="bs-hero-cta" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE, delay: 0.62 }}>
            <button type="button" className="bs-btn" onClick={() => router.go('events')}>看本月读书会 <Arrow size={14} /></button>
            <button type="button" className="bs-btn ghost" onClick={() => router.go('member')}>怎么借书</button>
          </motion.div>
        </div>
        <motion.div className="bs-hero-pic" initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.2, ease: EASE, delay: 0.1 }}>
          <img src={pic('book-05', 1400)} alt="书店里亮着灯的书架" />
          <motion.button type="button" className="bs-next" onClick={() => router.go('event', { id: next.id })} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.8 }}>
            <span className="bs-next-d"><b>{next.d}</b><em>12 月 · {next.w}</em></span>
            <span className="bs-next-t"><small>下一场读书会</small><b>{next.title}</b><em>{next.time} · 还剩 {next.left} 个位置</em></span>
            <span className="bs-next-go"><Arrow size={14} /></span>
          </motion.button>
        </motion.div>
      </section>

      <section className="bs-sec">
        <In className="bs-sec-h">
          <h2><span>本月</span>读书会</h2>
          <button type="button" className="bs-link" onClick={() => router.go('events')}>全部活动 <Arrow size={14} /></button>
        </In>
        <div className="bs-evs">
          {EVENTS.slice(0, 3).map((e, i) => <EventCard key={e.id} e={e} i={i} onOpen={() => router.go('event', { id: e.id })} />)}
        </div>
      </section>

      <section className="bs-sec bs-reading">
        <In className="bs-sec-h">
          <h2><span>店员</span>在读</h2>
          <button type="button" className="bs-link" onClick={() => router.go('shelf')}>去书架 <Arrow size={14} /></button>
        </In>
        <div className="bs-shelf-row">
          {BOOKS.slice(0, 5).map((b, i) => (
            <In key={b.id} className="bs-pick" delay={i * 0.07}>
              <Cover b={b} />
              <p>“{b.note}”</p>
            </In>
          ))}
        </div>
      </section>

      <section className="bs-band">
        <BgVideo className="bs-band-media" src={MEDIA['book-v1']?.url} poster={pic('book-02', 1600)} />
        <span className="bs-band-shade" />
        <In className="bs-band-t">
          <span className="bs-kicker light">会员借阅</span>
          <h2>一年 199 元，每次借两本，看完再还。</h2>
          <button type="button" className="bs-btn light" onClick={() => router.go('member')}>看看怎么借 <Arrow size={14} /></button>
        </In>
      </section>

      <section className="bs-sec bs-visit">
        <In className="bs-visit-t">
          <h2><span>来</span>店里</h2>
          <dl>
            <div><dt>地址</dt><dd>[演示地址] · 南京城南</dd></div>
            <div><dt>营业</dt><dd>每天 10:00–22:00 · 周一 13:00 开门</dd></div>
            <div><dt>楼上</dt><dd>二楼长桌可以坐着看书，不用消费</dd></div>
          </dl>
        </In>
        <div className="bs-mosaic">
          <In className="bs-m a" delay={0.05}><img src={pic('book-04', 900)} alt="" loading="lazy" /></In>
          <In className="bs-m b" delay={0.12}><img src={pic('book-01', 900)} alt="" loading="lazy" /></In>
          <In className="bs-m c" delay={0.19}><img src={pic('book-03', 900)} alt="" loading="lazy" /></In>
        </div>
      </section>
    </>
  );
}

function EventCard({ e, i, onOpen }) {
  const full = e.left === 0;
  return (
    <In className="bs-ev" delay={i * 0.07}>
      <button type="button" onClick={onOpen}>
        <span className="bs-ev-img"><img src={pic(e.photo, 800)} alt="" loading="lazy" /><em>{e.type}</em></span>
        <span className="bs-ev-date"><b>{e.d}</b><small>12 月 · {e.w}</small></span>
        <span className="bs-ev-t">
          <b>{e.title}</b>
          <span>{e.time} · {e.place}</span>
          <span className="bs-seats"><i><motion.i initial={{ scaleX: 0 }} whileInView={{ scaleX: (e.cap - e.left) / e.cap }} viewport={{ once: true }} transition={{ duration: 0.9, ease: EASE, delay: 0.2 }} /></i>{full ? '已满 · 可候补' : `还剩 ${e.left} / ${e.cap} 个位置`}</span>
        </span>
      </button>
    </In>
  );
}

function Cover({ b, size }) {
  return (
    <span className={'bs-cover' + (size ? ' ' + size : '')} style={{ background: b.bg, color: b.ink }}>
      <i aria-hidden="true" />
      <b>{b.title}</b>
      <em>{b.author}</em>
    </span>
  );
}

/* ---------------- 活动 ---------------- */
function Events({ router }) {
  const [type, setType] = useState('全部');
  const list = type === '全部' ? EVENTS : EVENTS.filter((e) => e.type === type);
  return (
    <div className="bs-sub">
      <In className="bs-sub-h"><span className="bs-kicker">读书会与活动</span><h1>十二月</h1><p>报名不用注册，填个称呼就行。会员参加读书会免费。</p></In>
      <div className="bs-filter" role="tablist" aria-label="活动类型">
        {['全部', '读书会', '新书分享', '手作'].map((t) => (
          <button key={t} type="button" role="tab" aria-selected={type === t} className={type === t ? 'on' : ''} onClick={() => setType(t)}>
            {type === t && <motion.span layoutId="bs-filter" className="bs-filter-pill" transition={{ type: 'spring', damping: 30, stiffness: 380 }} />}
            <span>{t}</span>
          </button>
        ))}
      </div>
      <motion.div layout className="bs-ev-list">
        <AnimatePresence initial={false}>
          {list.map((e) => (
            <motion.button layout key={e.id} type="button" className={'bs-row' + (e.left === 0 ? ' full' : '')} onClick={() => router.go('event', { id: e.id })}
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.35, ease: EASE }}>
              <span className="bs-row-d"><b>{e.d}</b><small>{e.w}</small></span>
              <span className="bs-row-t"><em>{e.type}</em><b>{e.title}</b><span>{e.time} · {e.place} · {e.host}</span></span>
              <span className="bs-row-s">{e.left === 0 ? '已满' : `剩 ${e.left} 位`}<Arrow size={14} /></span>
            </motion.button>
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

function Event({ ev, router, showToast }) {
  const { wide } = useSite();
  const [name, setName] = useState('');
  const [n, setN] = useState(1);
  const [member, setMember] = useState(false);
  const [tried, setTried] = useState(false);
  const full = ev.left === 0;
  const each = member ? ev.member : ev.price;
  const total = each * n;
  const submit = (e) => {
    e.preventDefault();
    if (full) { showToast('已加入候补，有人退出会通知你（演示）'); return; }
    setTried(true);
    if (!name.trim()) return;
    router.go('signed', { data: { id: ev.id, name: name.trim(), n, total } });
  };
  return (
    <div className="bs-sub bs-event">
      <button type="button" className="bs-back" onClick={router.back}>← 返回</button>
      <motion.div className="bs-event-pic" initial={{ opacity: 0, scale: 1.03 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.9, ease: EASE }}>
        <img src={pic(ev.photo, 1400)} alt="" />
        <span className="bs-event-date"><b>{ev.d}</b><em>12 月 · {ev.w}</em></span>
      </motion.div>
      <div className={'bs-event-body' + (wide ? ' two' : '')}>
        <div className="bs-event-main">
          <span className="bs-kicker">{ev.type}</span>
          <h1>{ev.title}</h1>
          <dl className="bs-meta">
            <div><dt>时间</dt><dd>12 月 {ev.d} 日 {ev.w} {ev.time}</dd></div>
            <div><dt>地点</dt><dd>{ev.place}</dd></div>
            <div><dt>带领</dt><dd>{ev.host}</dd></div>
            <div><dt>费用</dt><dd>{ev.member === 0 ? `${yuan(ev.price)}（含一杯饮品）· 会员免费` : `${yuan(ev.price)} · 会员 ${yuan(ev.member)}（含材料）`}</dd></div>
          </dl>
          {ev.desc.map((p) => <p key={p} className="bs-p">{p}</p>)}
        </div>
        <form className="bs-sign" onSubmit={submit} noValidate>
          <div className="bs-sign-h"><b>{full ? '名额已满' : '报名'}</b><span>{full ? '可以排队候补' : `还剩 ${ev.left} / ${ev.cap} 个位置`}</span></div>
          {!full && (
            <>
              <label className={'bs-field' + (tried && !name.trim() ? ' err' : '')}>
                <span>怎么称呼</span>
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="比如：小林" maxLength={20} />
                {tried && !name.trim() && <em>填一个称呼就行</em>}
              </label>
              <div className="bs-field">
                <span>几个人</span>
                <div className="bs-seg">
                  {[1, 2].map((x) => <button key={x} type="button" aria-pressed={n === x} className={n === x ? 'on' : ''} onClick={() => setN(x)}>{x} 人</button>)}
                </div>
              </div>
              <button type="button" className={'bs-member' + (member ? ' on' : '')} aria-pressed={member} onClick={() => setMember(!member)}>
                <span><b>我是会员</b><em>到场出示会员卡</em></span>
                <i className="bs-switch"><motion.i layout transition={{ type: 'spring', damping: 26, stiffness: 500 }} /></i>
              </button>
            </>
          )}
          <div className="bs-sign-foot">
            {!full && <span>{total === 0 ? '免费' : yuan(total)}<small>到场付</small></span>}
            <button type="submit" className="bs-btn">{full ? '排队候补' : '确认报名'}</button>
          </div>
          <p className="bs-fine">演示页面，不会真的报名。</p>
        </form>
      </div>
    </div>
  );
}

/** 演示用的入场码：确定性的格子图案，不对应任何内容 */
function FakeCode({ seed }) {
  const cells = useMemo(() => {
    let h = 0;
    for (let i = 0; i < seed.length; i += 1) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
    const out = [];
    const N = 21;
    const finder = (x, y) => [[0, 0], [N - 7, 0], [0, N - 7]].some(([a, b]) => x >= a && x < a + 7 && y >= b && y < b + 7);
    for (let y = 0; y < N; y += 1) {
      for (let x = 0; x < N; x += 1) {
        if (finder(x, y)) continue;
        h = (h * 1103515245 + 12345) >>> 0;
        if ((h >>> 16) & 1) out.push([x, y]);
      }
    }
    return out;
  }, [seed]);
  const F = ({ x, y }) => <g><rect x={x} y={y} width="7" height="7" fill="currentColor" /><rect x={x + 1} y={y + 1} width="5" height="5" fill="#fff" /><rect x={x + 2} y={y + 2} width="3" height="3" fill="currentColor" /></g>;
  return (
    <svg className="bs-code" viewBox="-1 -1 23 23" aria-label="演示入场码">
      <rect x="-1" y="-1" width="23" height="23" fill="#fff" />
      {cells.map(([x, y]) => <rect key={x + '-' + y} x={x} y={y} width="1" height="1" fill="currentColor" />)}
      <F x={0} y={0} /><F x={14} y={0} /><F x={0} y={14} />
    </svg>
  );
}

function Signed({ router, data }) {
  const ev = evOf(data.id);
  return (
    <div className="bs-sub bs-signed">
      <Check color="#2E2A4F" size={72} />
      <h1>报好名了</h1>
      <p>活动前一天会再提醒你（演示，没有真的报名）。</p>
      <motion.div className="bs-ticket" initial={{ opacity: 0, y: 24, rotate: -1.5 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.3 }}>
        <div className="bs-ticket-l">
          <span className="bs-kicker">{ev.type} · 入场券</span>
          <b>{ev.title}</b>
          <dl>
            <div><dt>时间</dt><dd>12 月 {ev.d} 日 {ev.w} {ev.time}</dd></div>
            <div><dt>称呼</dt><dd>{data.name} · {data.n} 人</dd></div>
            <div><dt>费用</dt><dd>{data.total === 0 ? '免费' : yuan(data.total) + ' 到场付'}</dd></div>
          </dl>
        </div>
        <div className="bs-ticket-r"><FakeCode seed={data.name + ev.id} /><small>到店出示</small></div>
      </motion.div>
      <div className="bs-signed-cta">
        <button type="button" className="bs-btn" onClick={() => router.go('events')}>看看别的活动</button>
        <button type="button" className="bs-btn ghost" onClick={router.home}>回首页</button>
      </div>
    </div>
  );
}

/* ---------------- 书架 ---------------- */
function Shelf() {
  const [cat, setCat] = useState('全部');
  const [open, setOpen] = useState(null);
  const list = cat === '全部' ? BOOKS : BOOKS.filter((b) => b.cat === cat);
  return (
    <div className="bs-sub">
      <In className="bs-sub-h"><span className="bs-kicker">店员在读</span><h1>书架</h1><p>每本都是店员自己读过、愿意推荐的。点开看推荐语。</p></In>
      <div className="bs-filter" role="tablist" aria-label="分类">
        {['全部', '小说', '散文', '古典'].map((t) => (
          <button key={t} type="button" role="tab" aria-selected={cat === t} className={cat === t ? 'on' : ''} onClick={() => setCat(t)}>
            {cat === t && <motion.span layoutId="bs-filter2" className="bs-filter-pill" transition={{ type: 'spring', damping: 30, stiffness: 380 }} />}
            <span>{t}</span>
          </button>
        ))}
      </div>
      <motion.div layout className="bs-books">
        <AnimatePresence initial={false}>
          {list.map((b) => (
            <motion.button layout key={b.id} type="button" className="bs-book" onClick={() => setOpen(b)} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.35, ease: EASE }}>
              <Cover b={b} />
              <b>{b.title}</b><span>{b.author} · {b.cat}</span>
            </motion.button>
          ))}
        </AnimatePresence>
      </motion.div>
      <AnimatePresence>
        {open && (
          <motion.div className="bs-modal" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(null)}>
            <motion.div className="bs-modal-in" role="dialog" aria-label={open.title} onClick={(e) => e.stopPropagation()} initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} transition={{ duration: 0.45, ease: EASE }}>
              <Cover b={open} size="lg" />
              <div>
                <span className="bs-kicker">{open.cat}</span>
                <h2>{open.title}</h2>
                <span className="bs-by">{open.author}</span>
                <p className="bs-quote">“{open.note}”<small>— 店员推荐</small></p>
                <p className="bs-stock"><i />店里有 {open.stock} 本 · 会员可借</p>
                <button type="button" className="bs-btn" onClick={() => setOpen(null)}>好的</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ---------------- 会员借阅 ---------------- */
function Member({ showToast }) {
  const [faq, setFaq] = useState(0);
  const tiers = [
    { name: '借阅卡', price: 199, list: ['每次借 2 本，借期 30 天', '续借一次，再加 15 天', '店里的书 9 折'], hot: false },
    { name: '读书会卡', price: 299, list: ['借阅卡的全部权益', '所有读书会免费参加', '饮品 9 折，手作课会员价'], hot: true },
  ];
  return (
    <div className="bs-sub">
      <In className="bs-sub-h"><span className="bs-kicker">会员借阅</span><h1>把书借回家</h1><p>店里一万本书里，标了"可借"的都能借。押金不收，丢了照价赔。</p></In>
      <div className="bs-tiers">
        {tiers.map((t, i) => (
          <In key={t.name} className={'bs-tier' + (t.hot ? ' hot' : '')} delay={i * 0.08}>
            {t.hot && <span className="bs-tier-tag">常来读书会的选这个</span>}
            <b>{t.name}</b>
            <strong>{yuan(t.price)}<small> / 年</small></strong>
            <ul>{t.list.map((x) => <li key={x}>{x}</li>)}</ul>
            <button type="button" className={'bs-btn' + (t.hot ? '' : ' ghost')} onClick={() => showToast('到店报手机号就能办（演示）')}>到店办卡</button>
          </In>
        ))}
      </div>
      <In className="bs-steps">
        {[['01', '到店办卡', '报手机号，一分钟办好'], ['02', '挑两本带走', '前台扫一下书，就借好了'], ['03', '30 天内还回来', '放进门口的还书箱就行，不用排队']].map(([n, a, b]) => (
          <div key={n}><span>{n}</span><b>{a}</b><p>{b}</p></div>
        ))}
      </In>
      <In className="bs-faq">
        <h2>常有人问</h2>
        {[['书弄坏了怎么办？', '轻微折角、划线都没关系。泡水或丢了，按书价赔。'], ['可以替朋友借吗？', '可以，用你的卡借，算在你的两本里。'], ['卡能退吗？', '办卡 7 天内没借过书，可以全额退。']].map(([q, a], i) => (
          <div key={q} className={'bs-q' + (faq === i ? ' on' : '')}>
            <button type="button" aria-expanded={faq === i} onClick={() => setFaq(faq === i ? -1 : i)}>{q}<i aria-hidden="true">+</i></button>
            <AnimatePresence initial={false}>
              {faq === i && (
                <motion.div className="bs-a" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: EASE }}>
                  <p>{a}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </In>
    </div>
  );
}

function Footer({ router }) {
  return (
    <footer className="bs-foot">
      <div className="bs-foot-big" aria-hidden="true">一隅</div>
      <div className="bs-foot-row">
        <div><b>一隅书店</b><span>南京 · 城南 · [演示地址]</span></div>
        <div className="bs-foot-links">
          <button type="button" onClick={() => router.go('events')}>读书会</button>
          <button type="button" onClick={() => router.go('shelf')}>店员在读</button>
          <button type="button" onClick={() => router.go('member')}>会员借阅</button>
        </div>
        <span className="bs-foot-fine">演示网站 · 图片视频来自 Pexels / Unsplash</span>
      </div>
    </footer>
  );
}
