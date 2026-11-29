import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Bump, CheckMark, Choice, EASE, Icon, NavBar, Sheet, StackView, Stepper, listIn, pic, useStack, useToast, yuan } from '../kit.jsx';

/* 山野咖啡：社区咖啡馆。核心是"到店前点好、前面还有几杯"，加储值。 */

const MENU = [
  { id: 'osm', cat: '季节', name: '桂花燕麦拿铁', desc: '限定 · 默认少糖', price: 26, photo: 'coffee-03', tag: '今日剩 18 杯' },
  { id: 'ice', cat: '季节', name: '冰拿铁 · 双份', desc: '燕麦奶可选', price: 24, photo: 'coffee-08' },
  { id: 'ame', cat: '经典', name: '山野美式', desc: '自家烘焙 · 中深烘', price: 18, photo: 'coffee-02' },
  { id: 'cb', cat: '经典', name: '冷萃 12 小时', desc: '每天只做 30 杯', price: 24, photo: 'coffee-06', soldOut: true },
  { id: 'pour', cat: '手冲', name: '手冲 · 云南保山', desc: '花香 · 柑橘 · 浅烘', price: 32, photo: 'coffee-01' },
  { id: 'tea', cat: '茶饮', name: '黑糖珍珠奶茶', desc: '现煮珍珠', price: 19, photo: 'coffee-07' },
  { id: 'oolong', cat: '茶饮', name: '冷泡乌龙', desc: '无糖 · 回甘', price: 16, photo: 'coffee-04' },
  { id: 'cro', cat: '烘焙', name: '巧克力栗子挞', desc: '每天 10:00 出炉', price: 16, photo: 'bake-04', simple: true },
];
const CATS = ['季节', '经典', '手冲', '茶饮', '烘焙'];
const STAGES = ['已下单', '排队中', '制作中', '可取杯'];

function Queue({ no, ahead, stage, mins }) {
  return (
    <div className="cf-queue">
      <div className="cf-q-row"><span>你的取杯号 <b>{no}</b></span><span>{stage >= 3 ? '到吧台报号取杯' : `约 ${mins} 分钟`}</span></div>
      <motion.strong key={ahead + '-' + stage} className="cf-q-big" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE }}>
        {stage >= 3 ? '可以取杯了' : stage === 2 ? '正在为你制作' : `前面还有 ${ahead} 杯`}
      </motion.strong>
      <div className="cf-q-bar">
        {STAGES.map((s, i) => <i key={s} className={i < stage || stage >= 3 ? 'done' : i === stage ? 'now' : ''} />)}
      </div>
      <div className="cf-q-labels">{STAGES.map((s, i) => <span key={s} className={i <= stage ? 'on' : ''}>{s}</span>)}</div>
    </div>
  );
}

export default function Coffee({ onClose = () => {}, preview = false, start = 'home' }) {
  const nav = useStack({ s: start });
  const [cart, setCart] = useState([]);
  const [spec, setSpec] = useState(null);
  const [mode, setMode] = useState('到店自取');
  const [cat, setCat] = useState('季节');
  const [balance, setBalance] = useState(186);
  const [order, setOrder] = useState({ no: 'A027', ahead: 3, stage: 1, items: [{ name: '桂花燕麦拿铁', opts: '大杯 · 少冰 · 燕麦奶', qty: 1, price: 32 }], mins: 6 });
  const [toast, showToast] = useToast();

  // 订单进度自己往前走（演示）
  useEffect(() => {
    if (preview || order.stage >= 3) return undefined;
    const t = setTimeout(() => {
      setOrder((o) => {
        if (o.ahead > 1 && o.stage === 1) return { ...o, ahead: o.ahead - 1, mins: Math.max(1, o.mins - 2) };
        const next = { ...o, stage: o.stage + 1, ahead: 0, mins: Math.max(0, o.mins - 2) };
        if (next.stage === 3) showToast(`${o.no} 可以取杯了`);
        return next;
      });
    }, 3200);
    return () => clearTimeout(t);
  }, [order, preview, showToast]);

  const count = cart.reduce((a, c) => a + c.qty, 0);
  const total = cart.reduce((a, c) => a + c.qty * c.price, 0);
  const tabKey = ['home', 'menu', 'order', 'wallet'].includes(nav.top.s) ? nav.top.s : null;

  const addToCart = (item, opts, qty, price) => {
    setCart((c) => {
      const key = item.id + '|' + opts;
      const hit = c.find((x) => x.key === key);
      if (hit) return c.map((x) => (x.key === key ? { ...x, qty: x.qty + qty } : x));
      return [...c, { key, id: item.id, name: item.name, opts, qty, price }];
    });
    setSpec(null);
    showToast('已加入购物车');
  };

  const screens = {
    home: () => (
      <div className="mp-page cf-home">
        <div className="cf-top">
          <NavBar title="山野咖啡" tone="light" clear onClose={onClose} />
          <div className="cf-store">
            <span><Icon name="pin" size={15} />文三路店 · 营业中 07:30–20:00</span>
            <button type="button" className="cf-bal" onClick={() => nav.tab({ s: 'wallet' })}>储值 {yuan(balance)}</button>
          </div>
          <button type="button" className="cf-queue-btn" onClick={() => nav.tab({ s: 'order' })} aria-label="查看订单进度">
            <Queue {...order} />
          </button>
        </div>
        <div className="cf-pad">
          <div className="cf-seg" role="group" aria-label="取餐方式">
            {['到店自取', '外送 · 3km 内'].map((m) => (
              <button key={m} type="button" aria-pressed={mode === m} className={mode === m ? 'on' : ''} onClick={() => setMode(m)}>
                {mode === m && <motion.span layoutId="cf-seg" className="cf-seg-pill" transition={{ type: 'spring', damping: 30, stiffness: 400 }} />}
                <span className="cf-seg-t">{m}</span>
              </button>
            ))}
          </div>
          <button type="button" className="cf-season" onClick={() => setSpec(MENU[0])}>
            <img src={pic('coffee-03', 900)} alt="" />
            <span className="cf-season-shade" />
            <span className="cf-season-tag">今日限定 · 剩 18 杯</span>
            <span className="cf-season-t"><b>桂花燕麦拿铁</b><em>桂花是今早现熬的，默认少糖</em></span>
            <span className="cf-season-p">{yuan(26)}<i>选规格</i></span>
          </button>
          <div className="cf-quick">
            {[['cup', '点单', () => nav.tab({ s: 'menu' })], ['card', '储值', () => nav.tab({ s: 'wallet' })], ['qr', '会员码', () => showToast('到店出示即可积分')], ['bean', '咖啡豆', () => showToast('豆子在店里称重卖')]].map(([ic, t, fn]) => (
              <button key={t} type="button" onClick={fn}><span><Icon name={ic} size={24} /></span>{t}</button>
            ))}
          </div>
          <h3 className="cf-h">你常点的</h3>
          <div className="cf-usual">
            {[MENU[2], MENU[1], MENU[5]].map((m, i) => (
              <motion.button key={m.id} type="button" className="cf-usual-card" onClick={() => setSpec(m)} {...listIn(i, 0.1)}>
                <img src={pic(m.photo, 400)} alt="" />
                <b>{m.name}</b><span>{yuan(m.price)}</span>
              </motion.button>
            ))}
          </div>
        </div>
      </div>
    ),

    menu: () => {
      const list = MENU.filter((m) => m.cat === cat);
      return (
        <div className="mp-page cf-menu">
          <NavBar title="点单" onClose={onClose} />
          <div className="cf-menu-strip"><span>{mode} · 文三路店</span><span>{order.stage >= 2 ? '现在下单不用等' : `前面还有 ${order.ahead} 杯`}</span></div>
          <div className="cf-menu-cols">
            <div className="cf-cats" role="tablist" aria-label="分类">
              {CATS.map((c) => (
                <button key={c} type="button" role="tab" aria-selected={cat === c} className={cat === c ? 'on' : ''} onClick={() => setCat(c)}>
                  {cat === c && <motion.i layoutId="cf-cat" className="cf-cat-mark" />}
                  {c}
                </button>
              ))}
            </div>
            <div className="cf-items">
              <motion.h4 key={cat} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{cat}</motion.h4>
              {list.map((m, i) => (
                <motion.div key={m.id} className={'cf-item' + (m.soldOut ? ' out' : '')} {...listIn(i)}>
                  <img src={pic(m.photo, 300)} alt="" />
                  <div className="cf-item-t">
                    <b>{m.name}</b>
                    <span>{m.desc}</span>
                    {m.tag && <em>{m.tag}</em>}
                    <strong>{yuan(m.price)}</strong>
                  </div>
                  {m.soldOut
                    ? <span className="cf-out">今日售罄</span>
                    : <button type="button" className="cf-add" aria-label={'选 ' + m.name} onClick={() => (m.simple ? addToCart(m, '', 1, m.price) : setSpec(m))}>+</button>}
                </motion.div>
              ))}
            </div>
          </div>
          <div className="cf-cartbar">
            <span className="cf-cart-ic"><Icon name="bag" size={22} />{count > 0 && <i><Bump k={count}>{count}</Bump></i>}</span>
            <span className="cf-cart-sum">{count ? <><b><Bump k={total}>{yuan(total)}</Bump></b><em>储值再省 {yuan(Math.round(total * 0.05 * 10) / 10)}</em></> : <em>还没有选饮品</em>}</span>
            <button type="button" disabled={!count} onClick={() => nav.push({ s: 'checkout' })}>去结算</button>
          </div>
        </div>
      );
    },

    checkout: () => {
      const pay = Math.round(total * 0.95 * 10) / 10;
      return (
        <div className="mp-page cf-checkout">
          <NavBar title="确认订单" onBack={nav.pop} onClose={onClose} />
          <div className="cf-pad">
            <div className="cf-card">
              <div className="cf-line"><span>取餐方式</span><b>{mode}</b></div>
              <div className="cf-line"><span>门店</span><b>文三路店</b></div>
              <div className="cf-line"><span>预计</span><b>下单后约 8 分钟</b></div>
            </div>
            <div className="cf-card">
              {cart.map((c) => (
                <div key={c.key} className="cf-co-item">
                  <div><b>{c.name}</b><span>{c.opts || '标准'}</span></div>
                  <em>×{c.qty}</em><strong>{yuan(c.qty * c.price)}</strong>
                </div>
              ))}
            </div>
            <div className="cf-card">
              <div className="cf-line"><span>商品合计</span><b>{yuan(total)}</b></div>
              <div className="cf-line green"><span>储值 95 折</span><b>−{yuan(Math.round((total - pay) * 10) / 10)}</b></div>
              <div className="cf-line"><span>储值余额</span><b>{yuan(balance)}</b></div>
            </div>
            <p className="cf-note">演示页面，不会真的扣款。</p>
          </div>
          <div className="cf-paybar">
            <span>实付 <b>{yuan(pay)}</b></span>
            <button type="button" onClick={() => {
              setBalance((b) => Math.round((b - pay) * 10) / 10);
              setOrder({ no: 'A029', ahead: 4, stage: 1, mins: 9, items: cart.map((c) => ({ name: c.name, opts: c.opts, qty: c.qty, price: c.price })) });
              setCart([]);
              nav.push({ s: 'paid' });
            }}>储值支付</button>
          </div>
        </div>
      );
    },

    paid: () => (
      <div className="mp-page cf-paid">
        <NavBar title="" onClose={onClose} />
        <div className="cf-paid-in">
          <CheckMark color="#2F3E2C" size={72} />
          <h2>下单成功</h2>
          <p>取杯号 <b>{order.no}</b>，做好了会提醒你</p>
          <button type="button" className="cf-btn" onClick={() => nav.tab({ s: 'order' })}>看取杯进度</button>
          <button type="button" className="cf-btn ghost" onClick={() => nav.tab({ s: 'menu' })}>再点一杯</button>
        </div>
      </div>
    ),

    order: () => (
      <div className="mp-page cf-order">
        <NavBar title="订单" onClose={onClose} />
        <div className="cf-pad">
          <div className="cf-ticket">
            <span className="cf-ticket-k">取杯号</span>
            <motion.strong key={order.no} initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.5, ease: EASE }}>{order.no}</motion.strong>
            <Queue {...order} />
            <span className="cf-ticket-tip">到店报取杯号即可，不用排队</span>
          </div>
          <div className="cf-card">
            {order.items.map((c, i) => (
              <div key={i} className="cf-co-item">
                <div><b>{c.name}</b><span>{c.opts || '标准'}</span></div>
                <em>×{c.qty}</em><strong>{yuan(c.qty * c.price)}</strong>
              </div>
            ))}
          </div>
        </div>
      </div>
    ),

    wallet: () => <Wallet balance={balance} setBalance={setBalance} onClose={onClose} showToast={showToast} />,
  };

  return (
    <div className={'mp cf' + (preview ? ' is-preview' : '')}>
      <StackView nav={nav} render={(t) => screens[t.s]()} />
      {tabKey && (
        <nav className="mp-tabbar cf-tabbar" aria-label="底部导航">
          {[['home', '首页', 'home'], ['menu', '点单', 'cup'], ['order', '订单', 'bag'], ['wallet', '储值', 'card']].map(([k, t, ic]) => (
            <button key={k} type="button" aria-current={tabKey === k ? 'page' : undefined} className={tabKey === k ? 'on' : ''} onClick={() => tabKey !== k && nav.tab({ s: k })}>
              <Icon name={ic} size={23} /><span>{t}</span>
            </button>
          ))}
        </nav>
      )}
      <SpecSheet item={spec} onClose={() => setSpec(null)} onAdd={addToCart} />
      {toast}
    </div>
  );
}

function SpecSheet({ item, onClose, onAdd }) {
  const [size, setSize] = useState('中杯');
  const [temp, setTemp] = useState('少冰');
  const [sugar, setSugar] = useState('少糖');
  const [milk, setMilk] = useState('燕麦奶');
  const [qty, setQty] = useState(1);
  useEffect(() => { if (item) { setSize('中杯'); setTemp(item.id === 'osm' ? '热' : '少冰'); setSugar('少糖'); setMilk('燕麦奶'); setQty(1); } }, [item]);
  const price = useMemo(() => (item ? item.price + (size === '大杯' ? 3 : 0) + (milk === '燕麦奶' && item.cat !== '茶饮' ? 3 : 0) : 0), [item, size, milk]);
  const opts = item ? [size, temp, sugar, item.cat !== '茶饮' ? milk : null].filter(Boolean).join(' · ') : '';
  return (
    <Sheet open={!!item} onClose={onClose} className="cf-spec" label="选规格">
      {item && (
        <>
          <div className="cf-spec-head">
            <img src={pic(item.photo, 600)} alt="" />
            <div><b>{item.name}</b><span>{item.desc}</span></div>
          </div>
          <div className="cf-spec-body">
            <Choice label="杯型" options={[{ v: '中杯' }, { v: '大杯', extra: '+3' }]} value={size} onChange={setSize} />
            <Choice label="温度" options={['热', '少冰', '正常冰']} value={temp} onChange={setTemp} />
            <Choice label="甜度" options={['不另加糖', '少糖', '标准']} value={sugar} onChange={setSugar} />
            {item.cat !== '茶饮' && <Choice label="奶" options={[{ v: '牛奶' }, { v: '燕麦奶', extra: '+3' }]} value={milk} onChange={setMilk} />}
          </div>
          <div className="cf-spec-foot">
            <div><b>{yuan(price * qty)}</b><span>{opts}</span></div>
            <Stepper value={qty} onChange={setQty} min={1} />
            <button type="button" onClick={() => onAdd(item, opts, qty, price)}>加入购物车</button>
          </div>
        </>
      )}
    </Sheet>
  );
}

function Wallet({ balance, setBalance, onClose, showToast }) {
  const tiers = [[100, 10], [300, 45], [500, 90]];
  const [pick, setPick] = useState(1);
  return (
    <div className="mp-page cf-wallet">
      <NavBar title="储值" onClose={onClose} />
      <div className="cf-pad">
        <div className="cf-wcard">
          <span>储值余额（元）</span>
          <motion.strong key={balance} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>{balance.toFixed(2)}</motion.strong>
          <em>储值消费享 95 折 · 生日当月再送一杯</em>
          <i className="cf-wcard-mark" aria-hidden="true">山野</i>
        </div>
        <h3 className="cf-h">充值</h3>
        <div className="cf-tiers" role="radiogroup" aria-label="充值档位">
          {tiers.map(([a, b], i) => (
            <button key={a} type="button" role="radio" aria-checked={pick === i} className={pick === i ? 'on' : ''} onClick={() => setPick(i)}>
              {i === 1 && <span className="cf-tier-hot">多数人选</span>}
              <b>充 {a}</b><em>送 {b}</em>
            </button>
          ))}
        </div>
        <button type="button" className="cf-btn" onClick={() => { const [a, b] = tiers[pick]; setBalance((x) => x + a + b); showToast(`演示：到账 ¥${a + b}`); }}>
          立即充值 {yuan(tiers[pick][0])}
        </button>
        <p className="cf-note">演示页面，不会真的扣款。</p>
        <h3 className="cf-h">最近记录</h3>
        <div className="cf-card">
          {[['11 月 26 日', '桂花燕麦拿铁 · 大杯', '−28.5'], ['11 月 20 日', '充 300 送 45', '+345'], ['11 月 18 日', '山野美式 × 2', '−34.2']].map(([d, t, v]) => (
            <div key={d + t} className="cf-rec"><div><b>{t}</b><span>{d}</span></div><strong className={v.startsWith('+') ? 'plus' : ''}>{v}</strong></div>
          ))}
        </div>
      </div>
    </div>
  );
}
