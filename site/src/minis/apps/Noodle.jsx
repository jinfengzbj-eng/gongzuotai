import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Bump, Choice, EASE, NavBar, Sheet, StackView, Stepper, listIn, pic, useStack, useToast, yuan } from '../kit.jsx';

/* 阿福面馆：扫桌码点单。面型、汤、辣度、加料都能选；下单后看后厨进度。 */

const ITEMS = [
  { id: 'hy', cat: '招牌面', name: '红油牛肉面', desc: '牛骨汤熬 12 小时 · 招牌', price: 28, photo: 'noodle-03', noodle: true },
  { id: 'xc', cat: '招牌面', name: '雪菜肉丝面', desc: '苏式白汤 · 清爽', price: 22, photo: 'noodle-01', noodle: true },
  { id: 'qt', cat: '招牌面', name: '清汤牛腩面', desc: '牛腩炖得软烂', price: 26, photo: 'noodle-02', noodle: true },
  { id: 'xl', cat: '小吃', name: '鲜肉小笼', desc: '一笼 8 只', price: 16, photo: 'noodle-07' },
  { id: 'sj', cat: '小吃', name: '手工水饺', desc: '现包现煮 · 12 只', price: 18, photo: 'noodle-06' },
  { id: 'gt', cat: '小吃', name: '锅贴', desc: '底脆 · 10 只', price: 15, photo: 'noodle-04' },
  { id: 'dj', cat: '饮品', name: '现磨豆浆', desc: '热 · 少糖', price: 5, photo: 'noodle-08' },
];
const CATS = ['招牌面', '小吃', '饮品'];
const SPICE = ['不辣', '微辣', '中辣', '特辣'];

function Chili({ n }) {
  return (
    <span className="nd-chili" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <svg key={i} width="12" height="14" viewBox="0 0 12 14" className={i < n ? 'on' : ''}><path d="M6 1c0 1.5 1 2 2 2.2C9.6 3.6 10 5 9.6 7c-.6 3.2-3 5.6-6.4 6 1.6-1.6 2-3.6 1.6-6C4.4 4.8 5 3 6 1z" fill="currentColor" /></svg>
      ))}
    </span>
  );
}

export default function Noodle({ onClose = () => {}, preview = false, start = 'menu' }) {
  const nav = useStack({ s: start });
  const [cat, setCat] = useState('招牌面');
  const [cart, setCart] = useState([]);
  const [spec, setSpec] = useState(null);
  const [order, setOrder] = useState(null);
  const [toast, showToast] = useToast();

  const count = cart.reduce((a, c) => a + c.qty, 0);
  const total = cart.reduce((a, c) => a + c.qty * c.price, 0);
  const add = (item, opts, qty, price) => {
    setCart((c) => {
      const key = item.id + '|' + opts;
      const hit = c.find((x) => x.key === key);
      if (hit) return c.map((x) => (x.key === key ? { ...x, qty: x.qty + qty } : x));
      return [...c, { key, name: item.name, opts, qty, price }];
    });
    setSpec(null);
  };

  // 后厨进度（演示）：每 3 秒走一点
  useEffect(() => {
    if (preview || !order || order.stage >= 2) return undefined;
    const t = setTimeout(() => {
      setOrder((o) => {
        const mins = Math.max(0, o.mins - 1);
        if (o.stage === 0) return { ...o, stage: 1, mins };
        if (mins <= 5) { showToast('面好了，马上端过来'); return { ...o, stage: 2, mins: 0 }; }
        return { ...o, mins };
      });
    }, 3000);
    return () => clearTimeout(t);
  }, [order, preview, showToast]);

  const screens = {
    menu: () => {
      const list = ITEMS.filter((m) => m.cat === cat);
      const sig = list[0];
      const rest = list.slice(1);
      return (
        <div className="mp-page nd-menu">
          <div className="nd-top">
            <NavBar title="阿福面馆" tone="light" clear onClose={onClose} />
            <div className="nd-table">
              <div><strong>3 号桌</strong><span>扫码点餐 · 不用等服务员</span></div>
              <span className="nd-busy"><i />后厨现在不忙 · 约 8 分钟出餐</span>
            </div>
          </div>
          <div className="nd-cats" role="tablist" aria-label="分类">
            {CATS.map((c) => (
              <button key={c} type="button" role="tab" aria-selected={cat === c} className={cat === c ? 'on' : ''} onClick={() => setCat(c)}>
                {c}{cat === c && <motion.i layoutId="nd-cat" className="nd-cat-line" />}
              </button>
            ))}
          </div>
          <div className="nd-pad">
            {sig && (
              <motion.button key={sig.id} type="button" className="nd-sig" onClick={() => (sig.noodle ? setSpec(sig) : add(sig, '', 1, sig.price))} {...listIn(0)}>
                <img src={pic(sig.photo, 900)} alt="" />
                <span className="nd-sig-shade" />
                {sig.id === 'hy' && <span className="nd-badge">店里卖得最多</span>}
                <span className="nd-sig-t"><b>{sig.name}</b><em>{sig.desc}</em></span>
                <span className="nd-sig-p">{yuan(sig.price)}<i>{sig.noodle ? '选面型' : '加一份'}</i></span>
              </motion.button>
            )}
            <div className="nd-grid">
              {rest.map((m, i) => (
                <motion.div key={m.id} className="nd-dish" {...listIn(i + 1)}>
                  <img src={pic(m.photo, 500)} alt="" />
                  <b>{m.name}</b><span>{m.desc}</span>
                  <div className="nd-dish-foot">
                    <strong>{yuan(m.price)}</strong>
                    <button type="button" aria-label={'点 ' + m.name} onClick={() => (m.noodle ? setSpec(m) : add(m, '', 1, m.price))}>{m.noodle ? '选面型' : '+'}</button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
          <div className="nd-cartbar">
            <span className="nd-cart-n">{count ? <>已点 <Bump k={count}><b>{count}</b></Bump> 样</> : '还没点'}</span>
            <span className="nd-cart-sum">{count ? <Bump k={total}>{yuan(total)}</Bump> : ''}</span>
            <button type="button" disabled={!count} onClick={() => {
              setOrder({ no: '0128', stage: 0, mins: 9, items: cart });
              setCart([]);
              nav.push({ s: 'order' });
            }}>下单</button>
          </div>
        </div>
      );
    },

    order: () => (
      <div className="mp-page nd-order">
        <NavBar title="我的订单" onBack={nav.pop} onClose={onClose} />
        {order && (
          <div className="nd-pad">
            <div className="nd-ticket">
              <div className="nd-ticket-h"><span>3 号桌</span><span>单号 {order.no}</span></div>
              <div className="nd-kitchen">
                <span className={'nd-pot' + (order.stage === 1 ? ' cooking' : '')} aria-hidden="true">
                  <i /><i /><i />
                  <svg width="56" height="40" viewBox="0 0 56 40"><path d="M6 14h44v8a18 18 0 0 1-18 18h-8A18 18 0 0 1 6 22z" fill="#B3261E" /><path d="M2 14h52" stroke="#2A1612" strokeWidth="3" strokeLinecap="round" /></svg>
                </span>
                <motion.strong key={order.stage} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE }}>
                  {['后厨已接单', '正在下面', '面好了，马上端过来'][order.stage]}
                </motion.strong>
                <span>{order.stage < 2 ? `约 ${order.mins} 分钟上桌` : '请留意服务员'}</span>
              </div>
              <div className="nd-progress">
                {['下单', '制作', '上桌'].map((s, i) => <div key={s} className={i <= order.stage ? 'on' : ''}><i />{s}</div>)}
                <motion.span className="nd-progress-fill" animate={{ scaleX: order.stage / 2 }} transition={{ duration: 0.6, ease: EASE }} />
              </div>
              <div className="nd-perf" aria-hidden="true" />
              {order.items.map((c) => (
                <div key={c.key} className="nd-line"><div><b>{c.name}</b>{c.opts && <span>{c.opts}</span>}</div><em>×{c.qty}</em><strong>{yuan(c.qty * c.price)}</strong></div>
              ))}
              <div className="nd-total"><span>合计</span><b>{yuan(order.items.reduce((a, c) => a + c.qty * c.price, 0))}</b></div>
              <p className="nd-pay">吃完到前台付，或扫桌上的码付 · 演示页面</p>
            </div>
            <div className="nd-actions">
              <button type="button" onClick={nav.pop}>加菜</button>
              <button type="button" onClick={() => showToast('已通知服务员，马上过来')}>呼叫服务员</button>
            </div>
          </div>
        )}
      </div>
    ),
  };

  return (
    <div className={'mp nd' + (preview ? ' is-preview' : '')}>
      <StackView nav={nav} render={(t) => screens[t.s]()} />
      <NoodleSheet item={spec} onClose={() => setSpec(null)} onAdd={add} />
      {toast}
    </div>
  );
}

function NoodleSheet({ item, onClose, onAdd }) {
  const [shape, setShape] = useState('细面');
  const [soup, setSoup] = useState('红汤');
  const [spice, setSpice] = useState(1);
  const [extra, setExtra] = useState([]);
  const [big, setBig] = useState('标准');
  const [qty, setQty] = useState(1);
  useEffect(() => { if (item) { setShape('细面'); setSoup(item.id === 'xc' ? '清汤' : '红汤'); setSpice(item.id === 'hy' ? 1 : 0); setExtra([]); setBig('标准'); setQty(1); } }, [item]);
  const EXTRA = { '卤蛋': 3, '加牛肉': 8, '青菜': 2 };
  const price = useMemo(() => (item ? item.price + extra.reduce((a, e) => a + EXTRA[e], 0) + (big === '大份' ? 4 : 0) : 0), [item, extra, big]); // eslint-disable-line react-hooks/exhaustive-deps
  const opts = [shape, soup, SPICE[spice], big === '大份' ? '大份' : null, ...extra].filter(Boolean).join(' · ');
  return (
    <Sheet open={!!item} onClose={onClose} className="nd-spec" label="选面型">
      {item && (
        <>
          <div className="nd-spec-head"><img src={pic(item.photo, 500)} alt="" /><div><b>{item.name}</b><span>{item.desc}</span></div></div>
          <div className="nd-spec-body">
            <Choice label="面型" options={['细面', '宽面', '韭叶', '刀削']} value={shape} onChange={setShape} />
            <Choice label="汤" options={['红汤', '清汤', '拌面']} value={soup} onChange={setSoup} />
            <div className="mp-choice">
              <span className="mp-choice-label">辣度</span>
              <div className="nd-spice" role="group" aria-label="辣度">
                {SPICE.map((s, i) => (
                  <button key={s} type="button" aria-pressed={spice === i} className={spice === i ? 'on' : ''} onClick={() => setSpice(i)}>
                    <Chili n={i} /><span>{s}</span>
                  </button>
                ))}
              </div>
            </div>
            <Choice label="加料" multi options={Object.entries(EXTRA).map(([v, p]) => ({ v, extra: '+' + p }))} value={extra} onChange={setExtra} />
            <Choice label="份量" options={[{ v: '标准' }, { v: '大份', extra: '+4' }]} value={big} onChange={setBig} />
          </div>
          <div className="nd-spec-foot">
            <div><b>{yuan(price * qty)}</b><span>{opts}</span></div>
            <Stepper value={qty} onChange={setQty} min={1} />
            <button type="button" onClick={() => onAdd(item, opts, qty, price)}>就要这碗</button>
          </div>
        </>
      )}
    </Sheet>
  );
}
