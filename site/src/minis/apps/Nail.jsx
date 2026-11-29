import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckMark, EASE, Icon, NavBar, StackView, listIn, pic, useStack, useToast, yuan } from '../kit.jsx';

/* 青禾美甲：没有底部标签栏。主线是"先选人、再选时间、再选款式"的预约，加作品集和次卡。 */

const TECHS = [
  { id: 'he', name: '小禾', title: '店长 · 擅长手绘', score: 4.9, n: 812, tone: '#E7C9C0', ink: '#6B2E46' },
  { id: 'june', name: '阿June', title: '资深 · 擅长猫眼', score: 4.8, n: 530, tone: '#D7B3C6', ink: '#5B2A45' },
  { id: 'qi', name: '七七', title: '技师 · 擅长纯色', score: 4.9, n: 207, tone: '#CBD6C4', ink: '#3F5A35' },
];
const WORKS = [
  { id: 'w1', photo: 'nail-07', name: '冬日雾紫拼色', kind: '猫眼', by: 'june', price: 198, mins: 90, tall: true },
  { id: 'w2', photo: 'nail-04', name: '大理石法式', kind: '法式', by: 'he', price: 168, mins: 80 },
  { id: 'w3', photo: 'nail-05', name: '小雏菊法式', kind: '手绘', by: 'he', price: 188, mins: 100, tall: true },
  { id: 'w4', photo: 'nail-01', name: '奶油裸粉', kind: '纯色', by: 'qi', price: 128, mins: 60 },
  { id: 'w5', photo: 'nail-06', name: '杏仁裸粉', kind: '纯色', by: 'qi', price: 128, mins: 60, tall: true },
  { id: 'w6', photo: 'nail-02', name: '玳瑁秋冬', kind: '手绘', by: 'june', price: 218, mins: 110 },
];
const DAYS = [['今天', 28, 11], ['周日', 29, 11], ['周一', 30, 11], ['周二', 1, 12], ['周三', 2, 12], ['周四', 3, 12], ['周五', 4, 12]];
const dayText = (i) => `${DAYS[i][0]} ${DAYS[i][2]} 月 ${DAYS[i][1]} 日`;
const SLOTS = ['10:00', '11:30', '13:00', '14:30', '16:00', '17:30', '19:00', '20:30'];
const isFull = (tech, d, s) => ((tech.length * 7 + d * 3 + s * 5) % 7) < 2 || (d === 0 && s < 4);
const techOf = (id) => TECHS.find((t) => t.id === id);

function Avatar({ t, size = 48 }) {
  return <span className="nl-ava" style={{ width: size, height: size, background: t.tone, color: t.ink, fontSize: size * 0.42 }}>{t.name[0]}</span>;
}

export default function Nail({ onClose = () => {}, preview = false, start = 'home' }) {
  const nav = useStack({ s: start });
  const [toast, showToast] = useToast();
  const [left, setLeft] = useState(6);
  const [booking, setBooking] = useState(null);

  const screens = {
    home: () => (
      <div className="mp-page nl-home">
        <NavBar title="青禾美甲" onClose={onClose} />
        <div className="nl-pad">
          <div className="nl-brand">
            <em>Qinghe Nail Studio</em>
            <span>成都 · 玉林西路 · 只做预约</span>
          </div>
          <div className="nl-card">
            <div className="nl-card-top"><span>单色美甲 10 次卡</span><span>2027.02.28 到期</span></div>
            <strong>还剩 <b>{left}</b> 次</strong>
            <div className="nl-dots" aria-label={`已用 ${10 - left} 次，共 10 次`}>
              {Array.from({ length: 10 }).map((_, i) => <i key={i} className={i < 10 - left ? 'used' : ''} />)}
            </div>
          </div>
          <button type="button" className="nl-cta" onClick={() => nav.push({ s: 'book' })}>
            <span><b>预约一次</b><em>最近可约：今天 17:30 · 七七</em></span>
            <span className="nl-cta-ar"><Icon name="chev" size={20} /></span>
          </button>
          <div className="nl-sec-h"><h3>技师</h3><span>点头像直接约 TA</span></div>
          <div className="nl-techs">
            {TECHS.map((t, i) => (
              <motion.button key={t.id} type="button" className="nl-tech" onClick={() => nav.push({ s: 'book', tech: t.id })} {...listIn(i, 0.1)}>
                <Avatar t={t} size={54} />
                <b>{t.name}</b><span>{t.title}</span>
                <em><Icon name="star" size={12} />{t.score} · {t.n} 单</em>
              </motion.button>
            ))}
          </div>
          <div className="nl-sec-h"><h3>本周新作</h3><button type="button" onClick={() => nav.push({ s: 'works' })}>看全部 <Icon name="chev" size={14} /></button></div>
          <div className="nl-new">
            {WORKS.slice(0, 4).map((w, i) => (
              <motion.button key={w.id} type="button" onClick={() => nav.push({ s: 'work', id: w.id })} {...listIn(i, 0.15)}>
                <img src={pic(w.photo, 500)} alt="" />
                <span>{w.name}</span>
              </motion.button>
            ))}
          </div>
          <div className="nl-shop">
            <div><Icon name="pin" size={18} /><span>玉林西路 37 号二楼（地铁 3 号线 衣冠庙站 B 口）</span></div>
            <div><Icon name="clock" size={18} /><span>11:00–21:30 · 周三店休</span></div>
            <button type="button" onClick={() => showToast('演示：拨打门店电话')}><Icon name="phone" size={18} />打电话</button>
          </div>
        </div>
      </div>
    ),

    works: () => <Works nav={nav} onClose={onClose} />,

    work: (t) => {
      const w = WORKS.find((x) => x.id === t.id);
      const by = techOf(w.by);
      return (
        <div className="mp-page nl-work">
          <NavBar title="" onBack={nav.pop} onClose={onClose} clear />
          <motion.img className="nl-work-img" src={pic(w.photo, 900)} alt={w.name} initial={{ scale: 1.06, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.7, ease: EASE }} />
          <div className="nl-work-body">
            <span className="nl-kind">{w.kind}</span>
            <h2>{w.name}</h2>
            <div className="nl-work-meta"><span>{yuan(w.price)}</span><span>约 {w.mins} 分钟</span><span>可用次卡抵扣基础款</span></div>
            <div className="nl-by"><Avatar t={by} size={40} /><div><b>{by.name} 做的</b><span>{by.title}</span></div></div>
            <button type="button" className="nl-btn" onClick={() => nav.push({ s: 'book', tech: w.by, style: w.id })}>约同款</button>
          </div>
        </div>
      );
    },

    book: (t) => <Book key={t._k} init={t} nav={nav} onClose={onClose} left={left} onDone={(b) => { setBooking(b); if (b.useCard) setLeft((x) => x - 1); nav.replace({ s: 'done' }); }} />,

    done: () => (
      <div className="mp-page nl-done">
        <NavBar title="" onClose={onClose} />
        <div className="nl-done-in">
          <CheckMark color="#5B2A45" size={76} />
          <h2>约好啦</h2>
          <p>到店前 2 小时会再提醒你一次</p>
          {booking && (
            <div className="nl-sum">
              <div><span>技师</span><b>{techOf(booking.tech).name}</b></div>
              <div><span>时间</span><b>{booking.day} {booking.slot}</b></div>
              <div><span>款式</span><b>{booking.style.name}</b></div>
              <div><span>支付</span><b>{booking.useCard ? '次卡抵扣 1 次' : yuan(booking.style.price) + ' 到店付'}</b></div>
            </div>
          )}
          <button type="button" className="nl-btn" onClick={() => showToast('演示：已加到手机日历')}>加到日历</button>
          <button type="button" className="nl-btn ghost" onClick={() => nav.tab({ s: 'home' })}>回首页</button>
        </div>
      </div>
    ),
  };

  return (
    <div className={'mp nl' + (preview ? ' is-preview' : '')}>
      <StackView nav={nav} render={(t) => screens[t.s](t)} />
      {toast}
    </div>
  );
}

function Works({ nav, onClose }) {
  const [kind, setKind] = useState('全部');
  const list = kind === '全部' ? WORKS : WORKS.filter((w) => w.kind === kind);
  return (
    <div className="mp-page nl-works">
      <NavBar title="作品集" onBack={nav.pop} onClose={onClose} />
      <div className="nl-filter" role="tablist" aria-label="款式">
        {['全部', '猫眼', '法式', '手绘', '纯色'].map((k) => (
          <button key={k} type="button" role="tab" aria-selected={kind === k} className={kind === k ? 'on' : ''} onClick={() => setKind(k)}>
            {kind === k && <motion.span layoutId="nl-filter" className="nl-filter-pill" transition={{ type: 'spring', damping: 30, stiffness: 400 }} />}
            <span>{k}</span>
          </button>
        ))}
      </div>
      <motion.div layout className="nl-masonry">
        <AnimatePresence>
          {list.map((w) => (
            <motion.button layout key={w.id} type="button" className={'nl-tile' + (w.tall ? ' tall' : '')} onClick={() => nav.push({ s: 'work', id: w.id })}
              initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.35, ease: EASE }}>
              <img src={pic(w.photo, 500)} alt="" />
              <span><b>{w.name}</b><em>{yuan(w.price)}</em></span>
            </motion.button>
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

function Book({ init, nav, onClose, left, onDone }) {
  const [step, setStep] = useState(init.tech ? (init.style ? 1 : 1) : 0);
  const [dir, setDir] = useState(1);
  const [tech, setTech] = useState(init.tech || null);
  const [day, setDay] = useState(1);
  const [slot, setSlot] = useState(null);
  const [style, setStyle] = useState(init.style || null);
  const [useCard, setUseCard] = useState(true);
  const steps = ['选技师', '选时间', '选款式', '确认'];
  const t = tech ? techOf(tech) : null;
  const st = style ? WORKS.find((w) => w.id === style) : null;
  const canNext = [!!tech, slot !== null, !!style, true][step];
  const go = (n) => { setDir(n > step ? 1 : -1); setStep(n); };
  const summary = useMemo(() => [t && t.name, slot !== null && `${DAYS[day][0]} ${SLOTS[slot]}`, st && st.name].filter(Boolean).join(' · '), [t, slot, day, st]);

  return (
    <div className="mp-page nl-book">
      <NavBar title="预约" onBack={step > 0 ? () => go(step - 1) : nav.pop} onClose={onClose} />
      <div className="nl-steps" aria-label={`第 ${step + 1} 步，共 4 步`}>
        {steps.map((s, i) => (
          <button key={s} type="button" className={i === step ? 'now' : i < step ? 'done' : ''} onClick={() => i < step && go(i)} disabled={i > step}>
            <i>{i < step ? '✓' : i + 1}</i><span>{s}</span>
          </button>
        ))}
        <motion.span className="nl-steps-line" animate={{ scaleX: step / 3 }} transition={{ duration: 0.5, ease: EASE }} />
      </div>
      <div className="nl-book-body">
        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.div key={step} custom={dir} initial={{ opacity: 0, x: dir * 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: dir * -40 }} transition={{ duration: 0.32, ease: EASE }}>
            {step === 0 && (
              <div className="nl-pick-tech">
                {TECHS.map((x) => (
                  <button key={x.id} type="button" aria-pressed={tech === x.id} className={tech === x.id ? 'on' : ''} onClick={() => { setTech(x.id); setSlot(null); }}>
                    <Avatar t={x} size={56} />
                    <div><b>{x.name}</b><span>{x.title}</span><em><Icon name="star" size={12} />{x.score} · 接过 {x.n} 单</em></div>
                    <i className="nl-radio" />
                  </button>
                ))}
              </div>
            )}
            {step === 1 && (
              <div className="nl-pick-time">
                <div className="nl-days">
                  {DAYS.map(([w, d], i) => (
                    <button key={d} type="button" aria-pressed={day === i} className={day === i ? 'on' : ''} onClick={() => { setDay(i); setSlot(null); }}>
                      <span>{w}</span><b>{d}</b>
                    </button>
                  ))}
                </div>
                <p className="nl-tip">{t ? t.name : ''} 在 {DAYS[day][0]} 的空档</p>
                <div className="nl-slots">
                  {SLOTS.map((s, i) => {
                    const full = isFull(tech || 'x', day, i);
                    return (
                      <button key={s} type="button" disabled={full} aria-pressed={slot === i} className={(slot === i ? 'on' : '') + (full ? ' full' : '')} onClick={() => setSlot(i)}>
                        {s}{full && <em>约满</em>}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            {step === 2 && (
              <div className="nl-pick-style">
                {WORKS.map((w) => (
                  <button key={w.id} type="button" aria-pressed={style === w.id} className={style === w.id ? 'on' : ''} onClick={() => setStyle(w.id)}>
                    <img src={pic(w.photo, 300)} alt="" />
                    <div><b>{w.name}</b><span>{w.kind} · 约 {w.mins} 分钟</span><em>{yuan(w.price)}</em></div>
                    <i className="nl-radio" />
                  </button>
                ))}
              </div>
            )}
            {step === 3 && st && t && (
              <div className="nl-confirm">
                <img src={pic(st.photo, 700)} alt="" />
                <div className="nl-sum">
                  <div><span>技师</span><b>{t.name}</b></div>
                  <div><span>时间</span><b>{dayText(day)} {SLOTS[slot]}</b></div>
                  <div><span>款式</span><b>{st.name}</b></div>
                  <div><span>时长</span><b>约 {st.mins} 分钟</b></div>
                </div>
                <button type="button" className={'nl-usecard' + (useCard ? ' on' : '')} aria-pressed={useCard} onClick={() => setUseCard(!useCard)}>
                  <span><b>用次卡抵扣</b><em>剩 {left} 次 · 抵扣基础款，造型差价到店补</em></span>
                  <i className="nl-switch"><motion.i layout transition={{ type: 'spring', damping: 26, stiffness: 500 }} /></i>
                </button>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="nl-bar">
        <span>{summary || '先选一位技师'}</span>
        {step < 3
          ? <button type="button" disabled={!canNext} onClick={() => go(step + 1)}>下一步</button>
          : <button type="button" onClick={() => onDone({ tech, day: dayText(day), slot: SLOTS[slot], style: st, useCard })}>确认预约</button>}
      </div>
    </div>
  );
}
