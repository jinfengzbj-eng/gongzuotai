import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { MEDIA } from '../../data/media.js';
import { Arrow, BgVideo, Check, EASE, In, Pages, Site, pic, useRouter, useScrolled, useSite, useStatusTone, useToast, yuan } from '../kit.jsx';

/* 拾光民宿（演示）：大理一座老院子改的六间房。
   官网要做的事只有三件：让人看到院子和房间、知道哪天有房、顺手发个询价。 */

const ROOMS = [
  { id: 'dawn', name: '晨光大床房', photo: 'stay-03', price: 468, size: 28, bed: '1.8 米大床', people: 2, face: '朝东 · 早上有太阳', count: 2, desc: '床头正对东窗，早上七点太阳会照到被子上。' },
  { id: 'attic', name: '阁楼双床房', photo: 'stay-04', price: 528, size: 32, bed: '两张 1.2 米床', people: 2, face: '尖顶阁楼 · 落地窗', count: 1, desc: '木结构尖顶，躺在床上能看到窗外的山。适合朋友结伴。' },
  { id: 'wood', name: '木作大床房', photo: 'stay-05', price: 428, size: 24, bed: '1.5 米大床', people: 2, face: '朝院子 · 很安静', count: 2, desc: '整面木作墙，晚上很安静，适合想好好睡一觉的人。' },
  { id: 'suite', name: '留白套房', photo: 'stay-07', price: 688, size: 45, bed: '1.8 米大床 + 沙发床', people: 3, face: '带小客厅', count: 1, desc: '一间卧室加一个小客厅，带孩子来住也宽敞。' },
];
const roomOf = (id) => ROOMS.find((r) => r.id === id);
const WEEK = ['日', '一', '二', '三', '四', '五', '六'];

/* 日期：0 = 今天（2026-11-28），到 2027-01-31 */
const T0 = new Date(2026, 10, 28);
const dateOf = (i) => { const d = new Date(T0); d.setDate(d.getDate() + i); return { y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate(), w: d.getDay() }; };
const indexOf = (y, m, d) => Math.round((new Date(y, m - 1, d) - T0) / 86400000);
const LAST = indexOf(2027, 1, 31);
const label = (i) => { const x = dateOf(i); return `${x.m} 月 ${x.d} 日`; };
const isFullDay = (i) => { const x = dateOf(i); return (x.m === 12 && [24, 25, 31].includes(x.d)) || (x.m === 1 && x.d === 1); };
const leftOf = (room, i) => {
  if (i < 0 || i > LAST || isFullDay(i)) return 0;
  const x = dateOf(i);
  const h = (i * 7 + room.id.length * 13 + room.count * 5) % 11;
  const busy = x.w === 5 || x.w === 6 ? 1 : 0;
  return Math.max(0, (h < 3 ? 0 : h < 6 ? 1 : room.count) - busy);
};
const totalLeft = (i) => ROOMS.reduce((a, r) => a + leftOf(r, i), 0);
const nightsOk = (from, to, room) => { for (let i = from; i < to; i += 1) if ((room ? leftOf(room, i) : totalLeft(i)) <= 0) return false; return true; };

export default function Stay({ preview = false, start = 'home' }) {
  return (
    <Site className="st" preview={preview}>
      <StayInner start={start} />
    </Site>
  );
}

function StayInner({ start }) {
  const router = useRouter({ page: start });
  const [toast, showToast] = useToast();
  const page = router.top.page;
  const pages = {
    home: () => <Home router={router} />,
    rooms: () => <Rooms router={router} />,
    room: (t) => <Room key={t._k} room={roomOf(t.id)} router={router} />,
    calendar: (t) => <CalendarPage key={t._k} router={router} start={t.start} />,
    inquire: (t) => <Inquire key={t._k} router={router} init={t} />,
    sent: (t) => <Sent router={router} data={t.data} />,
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

/* ---------------- 页头 ---------------- */
function Header({ router, page }) {
  const { wide, scrollRef } = useSite();
  const scrolled = useScrolled(60);
  const [menu, setMenu] = useState(false);
  const clear = page === 'home' && !scrolled && !menu;
  useStatusTone(clear || menu ? 'light' : 'dark');
  const nav = [['rooms', '房间'], ['calendar', '房态'], ['home#way', '怎么来']];
  const to = (p) => {
    setMenu(false);
    if (p === 'home#way') {
      if (page !== 'home') router.home();
      setTimeout(() => scrollRef.current?.querySelector('[data-anchor="way"]')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), page === 'home' ? 0 : 520);
      return;
    }
    router.go(p);
  };
  return (
    <header className={'st-head' + (clear ? ' clear' : '') + (menu ? ' menu-on' : '')}>
      <div className="st-head-in">
        <button type="button" className="st-logo" onClick={() => { setMenu(false); router.home(); }} aria-label="拾光民宿 首页">
          <b>拾光</b><span>SHIGUANG · DALI</span>
        </button>
        {wide ? (
          <nav className="st-nav" aria-label="主导航">
            {nav.map(([p, t]) => <button key={p} type="button" className={page === p ? 'on' : ''} onClick={() => to(p)}>{t}</button>)}
            <button type="button" className="st-cta" onClick={() => router.go('inquire')}>发询价</button>
          </nav>
        ) : (
          <button type="button" className="st-burger" aria-label={menu ? '关闭菜单' : '打开菜单'} aria-expanded={menu} onClick={() => setMenu(!menu)}>
            <i /><i />
          </button>
        )}
      </div>
      <AnimatePresence>
        {menu && !wide && (
          <motion.div className="st-menu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            {[...nav, ['inquire', '发询价']].map(([p, t], i) => (
              <motion.button key={p} type="button" onClick={() => to(p)} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE, delay: 0.06 + i * 0.06 }}>{t}</motion.button>
            ))}
            <p>大理 · 洱海西岸 · 六间房</p>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

/* ---------------- 首页 ---------------- */
function Home({ router }) {
  const { wide } = useSite();
  const video = wide ? MEDIA['stay-v3']?.url : MEDIA['stay-v1']?.url;
  return (
    <>
      <section className="st-hero">
        <BgVideo className="st-hero-media" src={video} poster={pic(wide ? 'stay-01' : 'stay-03', 1600)} />
        <span className="st-hero-shade" />
        <div className="st-hero-t">
          <motion.span className="st-kicker" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.2 }}>大理 · 洱海西岸 · 一座白族老院子</motion.span>
          <h1>
            <motion.span initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease: EASE, delay: 0.25 }}>洱海边的</motion.span>
            <motion.span initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease: EASE, delay: 0.38 }}>六间房</motion.span>
          </h1>
          <motion.div className="st-hero-cta" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE, delay: 0.6 }}>
            <button type="button" className="st-btn light" onClick={() => router.go('calendar')}>查房态</button>
            <button type="button" className="st-btn line" onClick={() => router.go('rooms')}>看看房间</button>
          </motion.div>
        </div>
        <span className="st-hero-scroll" aria-hidden="true"><i /></span>
      </section>

      <section className="st-sec st-intro">
        <In className="st-intro-t">
          <span className="st-eyebrow">关于我们</span>
          <h2>每天只住六组客人</h2>
          <p>2019 年，我们把一座白族老院子改成了六间房。不接团，不做婚宴，早餐用的是院子里自己种的菜。</p>
          <p>想安静几天的人，来对地方了。</p>
        </In>
        <div className="st-intro-pics">
          <In className="st-pic a" delay={0.1}><img src={pic('stay-02', 1000)} alt="白墙黛瓦的院门" loading="lazy" /></In>
          <In className="st-pic b" delay={0.2}><img src={pic('stay-06', 800)} alt="公共客厅" loading="lazy" /></In>
        </div>
      </section>

      <section className="st-sec">
        <In className="st-sec-h">
          <div><span className="st-eyebrow">房间</span><h2>四种房型，一共六间</h2></div>
          <button type="button" className="st-link" onClick={() => router.go('rooms')}>全部房间 <Arrow size={14} /></button>
        </In>
        <div className="st-rooms">
          {ROOMS.map((r, i) => <RoomCard key={r.id} r={r} i={i} onOpen={() => router.go('room', { id: r.id })} />)}
        </div>
      </section>

      <section className="st-sec st-avail">
        <In className="st-sec-h">
          <div><span className="st-eyebrow">房态</span><h2>这两周还有房</h2></div>
          <button type="button" className="st-link" onClick={() => router.go('calendar')}>完整房态 <Arrow size={14} /></button>
        </In>
        <In className="st-strip" delay={0.1}>
          {Array.from({ length: 14 }).map((_, i) => {
            const n = totalLeft(i);
            const x = dateOf(i);
            return (
              <button key={i} type="button" className={'st-day' + (n === 0 ? ' full' : '') + (x.w === 0 || x.w === 6 ? ' we' : '')} disabled={n === 0} onClick={() => router.go('calendar', { start: i })}>
                <span>{i === 0 ? '今天' : '周' + WEEK[x.w]}</span>
                <b>{x.d}</b>
                <i className="st-day-bar"><motion.i initial={{ scaleY: 0 }} whileInView={{ scaleY: n / 6 }} viewport={{ once: true }} transition={{ duration: 0.8, ease: EASE, delay: i * 0.03 }} /></i>
                <em>{n === 0 ? '满' : '剩 ' + n}</em>
              </button>
            );
          })}
        </In>
      </section>

      <section className="st-sec st-day-life">
        <In><span className="st-eyebrow">住在这里的一天</span></In>
        <div className="st-life">
          {[['07:30', '早餐', '院子里的菜，现做的饵块和米线'], ['10:00', '骑车环海', '门口借自行车，往北骑二十分钟就是湿地'], ['15:00', '回来喝茶', '客厅有茶，也有一墙的书'], ['18:30', '看晚霞', '屋顶露台朝西，天晴的话很好看']].map(([t, a, b], i) => (
            <In key={t} className="st-life-i" delay={i * 0.08}>
              <span>{t}</span><b>{a}</b><p>{b}</p>
            </In>
          ))}
        </div>
      </section>

      <section className="st-sec st-way" data-anchor="way">
        <In className="st-way-t">
          <span className="st-eyebrow">怎么来</span>
          <h2>大理站打车四十分钟</h2>
          <ul>
            <li><b>大理站</b><span>打车约 40 分钟；提前说的话可以来接（另收费）</span></li>
            <li><b>大理机场</b><span>打车约 1 小时</span></li>
            <li><b>大理古城</b><span>打车约 25 分钟</span></li>
          </ul>
          <p className="st-addr">地址：[演示地址] · 入住 14:00 以后，退房 12:00 以前</p>
        </In>
        <In className="st-map" delay={0.1}>
          <svg viewBox="0 0 400 300" role="img" aria-label="示意地图">
            <rect width="400" height="300" fill="#E8E3D8" />
            <path d="M210 20c40 30 60 70 55 120s-30 90-20 140h-80c-15-40 10-80 5-120s-20-100 40-140z" fill="#C6D6D9" />
            <path d="M40 40c30 50 20 120 50 170" stroke="#D2C8B6" strokeWidth="10" fill="none" strokeLinecap="round" />
            <path d="M60 250 C120 200 140 160 170 150" stroke="#fff" strokeWidth="4" fill="none" strokeDasharray="2 8" strokeLinecap="round" />
            <circle cx="170" cy="150" r="9" fill="#2D4A55" /><circle cx="170" cy="150" r="18" fill="#2D4A55" opacity=".18" />
            <text x="186" y="146" fontSize="15" fill="#2D4A55" fontWeight="700">拾光</text>
            <circle cx="60" cy="250" r="5" fill="#8C8676" /><text x="72" y="262" fontSize="12" fill="#6B6556">大理站</text>
            <circle cx="92" cy="200" r="5" fill="#8C8676" /><text x="104" y="212" fontSize="12" fill="#6B6556">古城</text>
            <text x="238" y="120" fontSize="13" fill="#5E7C84" letterSpacing="4">洱海</text>
            <text x="16" y="290" fontSize="10" fill="#9A9282">示意图，非真实比例</text>
          </svg>
        </In>
      </section>
    </>
  );
}

function RoomCard({ r, i, onOpen }) {
  return (
    <In className="st-room" delay={i * 0.06}>
      <button type="button" onClick={onOpen}>
        <span className="st-room-img"><img src={pic(r.photo, 900)} alt="" loading="lazy" /><em>共 {r.count} 间</em></span>
        <span className="st-room-t">
          <b>{r.name}</b>
          <span>{r.size}㎡ · {r.bed} · {r.face}</span>
          <strong>{yuan(r.price)} <small>起 / 晚</small></strong>
        </span>
      </button>
    </In>
  );
}

/* ---------------- 房间列表 / 详情 ---------------- */
function Rooms({ router }) {
  return (
    <div className="st-sub">
      <In className="st-sub-h"><span className="st-eyebrow">房间</span><h1>四种房型，一共六间</h1><p>价格是平日价，周末和节假日会高一些，询价时店主会告诉你。</p></In>
      <div className="st-rooms list">
        {ROOMS.map((r, i) => <RoomCard key={r.id} r={r} i={i} onOpen={() => router.go('room', { id: r.id })} />)}
      </div>
    </div>
  );
}

function Room({ room, router }) {
  const { wide } = useSite();
  const [range, setRange] = useState({ from: null, to: null });
  const nights = range.from !== null && range.to !== null ? range.to - range.from : 0;
  return (
    <div className="st-sub st-room-page">
      <button type="button" className="st-back" onClick={router.back}><span>←</span> 返回</button>
      <div className="st-room-top">
        <motion.div className="st-room-hero" initial={{ opacity: 0, scale: 1.03 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.9, ease: EASE }}>
          <img src={pic(room.photo, 1400)} alt={room.name} />
        </motion.div>
        <div className="st-room-info">
          <span className="st-eyebrow">共 {room.count} 间</span>
          <h1>{room.name}</h1>
          <p>{room.desc}</p>
          <dl className="st-facts">
            <div><dt>面积</dt><dd>{room.size}㎡</dd></div>
            <div><dt>床</dt><dd>{room.bed}</dd></div>
            <div><dt>可住</dt><dd>{room.people} 人</dd></div>
            <div><dt>特点</dt><dd>{room.face}</dd></div>
          </dl>
          <ul className="st-incl">{['含两份早餐', '管家微信，随时问', '可借自行车', '提前说可接站'].map((t) => <li key={t}>{t}</li>)}</ul>
        </div>
      </div>
      <In className="st-cal-wrap">
        <div className="st-cal-h"><h2>这间房哪天有空</h2><span>点入住日，再点退房日</span></div>
        <Calendar room={room} months={wide ? 2 : 1} range={range} setRange={setRange} />
        <div className="st-cal-foot">
          <span>{nights ? <>{label(range.from)} 入住 · {nights} 晚 · 约 <b>{yuan(room.price * nights)}</b></> : '还没选日期'}</span>
          <button type="button" className="st-btn dark" onClick={() => router.go('inquire', { room: room.id, from: range.from, to: range.to })}>
            {nights ? '用这几天询价' : '直接询价'}
          </button>
        </div>
      </In>
    </div>
  );
}

/* ---------------- 房态日历 ---------------- */
function CalendarPage({ router, start }) {
  const { wide } = useSite();
  const [range, setRange] = useState({ from: start ?? null, to: null });
  const nights = range.from !== null && range.to !== null ? range.to - range.from : 0;
  return (
    <div className="st-sub">
      <In className="st-sub-h"><span className="st-eyebrow">房态</span><h1>哪天还有房</h1><p>格子里的数字是那天还剩几间。点入住日，再点退房日。</p></In>
      <In className="st-cal-wrap" delay={0.08}>
        <Calendar months={wide ? 2 : 1} range={range} setRange={setRange} />
        <div className="st-legend"><span><i className="ok" />有房</span><span><i className="few" />剩 1 间</span><span><i className="no" />已满</span></div>
        <div className="st-cal-foot">
          <span>{nights ? <>{label(range.from)} – {label(range.to)} · {nights} 晚</> : range.from !== null ? `${label(range.from)} 入住，再选退房日` : '还没选日期'}</span>
          <button type="button" className="st-btn dark" disabled={!nights} onClick={() => router.go('inquire', { from: range.from, to: range.to })}>用这几天询价</button>
        </div>
      </In>
    </div>
  );
}

function Calendar({ room, months = 1, range, setRange }) {
  const [m0, setM0] = useState(() => (range.from !== null && dateOf(range.from).m === 1 ? 1 : 0));
  const list = [[2026, 12], [2027, 1]];
  const shown = months === 2 ? list : [list[m0]];
  const left = (i) => (room ? leftOf(room, i) : totalLeft(i));
  const pick = (i) => {
    const { from, to } = range;
    if (from === null || to !== null || i <= from) { if (left(i) > 0) setRange({ from: i, to: null }); return; }
    if (nightsOk(from, i, room)) setRange({ from, to: i });
    else if (left(i) > 0) setRange({ from: i, to: null });
  };
  return (
    <div className={'st-cal' + (months === 2 ? ' two' : '')}>
      {months === 1 && (
        <div className="st-cal-nav">
          <button type="button" disabled={m0 === 0} onClick={() => setM0(0)} aria-label="上个月">‹</button>
          <b>{shown[0][0]} 年 {shown[0][1]} 月</b>
          <button type="button" disabled={m0 === 1} onClick={() => setM0(1)} aria-label="下个月">›</button>
        </div>
      )}
      {shown.map(([y, m]) => {
        const first = new Date(y, m - 1, 1).getDay();
        const offset = (first + 6) % 7;
        const days = new Date(y, m, 0).getDate();
        return (
          <div key={m} className="st-month">
            {months === 2 && <b className="st-month-t">{y} 年 {m} 月</b>}
            <div className="st-grid">
              {['一', '二', '三', '四', '五', '六', '日'].map((w) => <span key={w} className="st-wk">{w}</span>)}
              {Array.from({ length: offset }).map((_, k) => <span key={'e' + k} />)}
              {Array.from({ length: days }).map((_, k) => {
                const i = indexOf(y, m, k + 1);
                const past = i < 0;
                const n = past ? 0 : left(i);
                const sel = range.from === i || range.to === i;
                const inR = range.from !== null && range.to !== null && i > range.from && i < range.to;
                const cls = ['st-cell', past ? 'past' : n === 0 ? 'no' : n === 1 ? 'few' : 'ok', sel ? 'sel' : '', inR ? 'in' : '', range.from === i ? 'from' : '', range.to === i ? 'to' : ''].join(' ');
                const canEnd = range.from !== null && range.to === null && i > range.from && nightsOk(range.from, i, room);
                return (
                  <button key={k} type="button" className={cls} disabled={past || (n === 0 && !canEnd)} onClick={() => pick(i)} aria-pressed={sel}>
                    <b>{k + 1}</b>
                    <em>{past ? '' : range.to === i ? '退房' : range.from === i ? '入住' : n === 0 ? '满' : '剩' + n}</em>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ---------------- 询价 ---------------- */
function Inquire({ router, init }) {
  const [room, setRoom] = useState(init.room || 'any');
  const [people, setPeople] = useState(2);
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [note, setNote] = useState('');
  const [tried, setTried] = useState(false);
  const has = init.from !== null && init.from !== undefined && init.to !== null && init.to !== undefined;
  const nights = has ? init.to - init.from : 0;
  const r = room === 'any' ? null : roomOf(room);
  const est = useMemo(() => (r && nights ? r.price * nights : null), [r, nights]);
  const err = { name: tried && !name.trim(), contact: tried && !contact.trim() };
  const submit = (e) => {
    e.preventDefault();
    setTried(true);
    if (!name.trim() || !contact.trim()) return;
    router.go('sent', { data: { name: name.trim(), room: r ? r.name : '哪间都行', dates: has ? `${label(init.from)} – ${label(init.to)}，${nights} 晚` : '日期待定', people } });
  };
  return (
    <div className="st-sub st-inq">
      <In className="st-sub-h"><span className="st-eyebrow">询价</span><h1>想住几晚？</h1><p>填好发过来，店主会在微信里回你价格和房间情况。</p></In>
      <In as="form" className="st-form" delay={0.08} onSubmit={submit} noValidate>
        <div className="st-field">
          <span className="st-label">日期</span>
          <button type="button" className="st-date" onClick={() => router.go('calendar', { start: has ? init.from : undefined })}>
            {has ? <><b>{label(init.from)} – {label(init.to)}</b><em>{nights} 晚 · 改日期</em></> : <><b>还没选日期</b><em>去房态里选</em></>}
          </button>
        </div>
        <div className="st-field">
          <span className="st-label">房型</span>
          <div className="st-chips" role="radiogroup" aria-label="房型">
            {[['any', '哪间都行'], ...ROOMS.map((x) => [x.id, x.name])].map(([id, t]) => (
              <button key={id} type="button" role="radio" aria-checked={room === id} className={room === id ? 'on' : ''} onClick={() => setRoom(id)}>{t}</button>
            ))}
          </div>
        </div>
        <div className="st-field">
          <span className="st-label">几位</span>
          <div className="st-step">
            <button type="button" aria-label="少一位" disabled={people <= 1} onClick={() => setPeople(people - 1)}>−</button>
            <b>{people} 位</b>
            <button type="button" aria-label="多一位" disabled={people >= 6} onClick={() => setPeople(people + 1)}>+</button>
          </div>
        </div>
        <div className="st-row2">
          <label className={'st-field' + (err.name ? ' err' : '')}>
            <span className="st-label">怎么称呼</span>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="比如：王小姐" maxLength={20} />
            {err.name && <em className="st-err">填一个称呼就行</em>}
          </label>
          <label className={'st-field' + (err.contact ? ' err' : '')}>
            <span className="st-label">微信号或手机</span>
            <input value={contact} onChange={(e) => setContact(e.target.value)} placeholder="店主会加你，或打给你" maxLength={30} />
            {err.contact && <em className="st-err">留一个联系方式，店主好回你</em>}
          </label>
        </div>
        <label className="st-field">
          <span className="st-label">想说的话（可不填）</span>
          <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} placeholder="比如：带一个 5 岁的孩子，想要安静的房间" maxLength={200} />
        </label>
        <div className="st-form-foot">
          <span>{est ? <>{r.name} · {nights} 晚 · 约 <b>{yuan(est)}</b></> : '价格店主会在微信里告诉你'}</span>
          <button type="submit" className="st-btn dark">发送询价 <Arrow size={14} /></button>
        </div>
        <p className="st-fine">演示页面，不会真的发送。</p>
      </In>
    </div>
  );
}

function Sent({ router, data }) {
  return (
    <div className="st-sub st-sent">
      <Check color="#2D4A55" size={76} />
      <h1>询价发出去了</h1>
      <p>店主通常 30 分钟内在微信里回复你（演示，没有真的发送）。</p>
      {data && (
        <dl className="st-facts sum">
          <div><dt>称呼</dt><dd>{data.name}</dd></div>
          <div><dt>日期</dt><dd>{data.dates}</dd></div>
          <div><dt>房型</dt><dd>{data.room}</dd></div>
          <div><dt>人数</dt><dd>{data.people} 位</dd></div>
        </dl>
      )}
      <button type="button" className="st-btn dark" onClick={router.home}>回首页</button>
    </div>
  );
}

function Footer({ router }) {
  return (
    <footer className="st-foot">
      <div className="st-foot-cta">
        <h2>想来住几晚？</h2>
        <button type="button" className="st-btn light" onClick={() => router.go('inquire')}>发个询价 <Arrow size={14} /></button>
      </div>
      <div className="st-foot-info">
        <span><b>拾光</b> 民宿 · 大理</span>
        <span>[演示地址] · 微信 [演示]</span>
        <span>演示网站 · 图片来自 Pexels / Unsplash</span>
      </div>
    </footer>
  );
}
