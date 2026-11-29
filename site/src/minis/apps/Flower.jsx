import { useState } from 'react';
import { motion } from 'motion/react';
import { CheckMark, EASE, NavBar, StackView, listIn, pic, useStack, useToast, yuan } from '../kit.jsx';

/* 小满花店：每天早上更新"今天的花"，卖完就没有。选花束、配送时段、贺卡代写。 */

const BOUQUETS = [
  { id: 'pe', name: '花束礼盒', price: 168, left: 3, photo: 'flower-05', desc: '花束配礼盒和缎带，拿去送人不用再包', mood: '送礼' },
  { id: 'co', name: '浓色手捧花', price: 198, left: 2, photo: 'flower-01', desc: '颜色浓一点，适合纪念日', mood: '浓郁' },
  { id: 'su', name: '牛皮纸小花束', price: 88, left: 6, photo: 'flower-02', desc: '送刚入职、刚搬家的朋友', mood: '明亮' },
  { id: 'ny', name: '新年红', price: 128, left: 5, photo: 'flower-04', desc: '红色包装 · 白色小花', mood: '节日' },
  { id: 'own', name: '店主手扎 · 随机', price: 99, left: 4, photo: 'flower-07', desc: '交给店主，用今天最好的花扎', mood: '惊喜' },
];
const SIZES = [['小束', 0], ['标准', 60], ['大束', 120]];
const SLOTS = [['14:00–16:00', false], ['16:00–18:00', false], ['18:00–20:00', true]];
const CARDS = {
  '生日': '生日快乐。愿新的一岁，每天都有一点小小的开心。',
  '纪念日': '谢谢你一直在。今天和以后的每一天，都想和你一起过。',
  '谢谢你': '谢谢你帮了我那么多，这束花是一点心意。',
  '新年': '新年快乐，愿你被这一年温柔对待。',
};

export default function Flower({ onClose = () => {}, preview = false, start = 'today' }) {
  const nav = useStack({ s: start });
  const [toast, showToast] = useToast();
  const [done, setDone] = useState(null);

  const screens = {
    today: () => (
      <div className="mp-page fl-today">
        <div className="fl-hero">
          <img src={pic('flower-02', 900)} alt="" />
          <span className="fl-hero-shade" />
          <NavBar title="小满花店" tone="light" clear onClose={onClose} />
          <div className="fl-hero-t">
            <span>11 月 28 日 · 周六</span>
            <h1>今天的花</h1>
            <em>今早 7 点到店的花材，卖完就没有了</em>
          </div>
        </div>
        <div className="fl-note"><i />18:00 前下单，今天送到 · 厦门思明、湖里 3 公里内免运费</div>
        <div className="fl-list">
          {BOUQUETS.map((b, i) => (
            <motion.button key={b.id} type="button" className="fl-item" onClick={() => nav.push({ s: 'detail', id: b.id })} {...listIn(i, 0.08)}>
              <span className="fl-item-img"><img src={pic(b.photo, 700)} alt="" /><em>{b.mood}</em></span>
              <span className="fl-item-t">
                <b>{b.name}</b>
                <span>{b.desc}</span>
                <span className="fl-item-row"><strong>{yuan(b.price)} 起</strong><i>今天还剩 {b.left} 束</i></span>
              </span>
            </motion.button>
          ))}
        </div>
      </div>
    ),
    detail: (t) => <Detail key={t._k} id={t.id} nav={nav} onClose={onClose} onDone={(d) => { setDone(d); nav.replace({ s: 'done' }); }} showToast={showToast} />,
    done: () => (
      <div className="mp-page fl-done">
        <NavBar title="" onClose={onClose} />
        <div className="fl-done-in">
          <CheckMark color="#3E5B32" size={76} />
          <h2>花店已接单</h2>
          <p>包好后店主会拍照发给你确认</p>
          {done && (
            <div className="fl-sum">
              <img src={pic(done.photo, 300)} alt="" />
              <div><b>{done.name} · {done.size}</b><span>{done.how} · {done.slot}</span>{done.card && <em>“{done.card}”</em>}</div>
            </div>
          )}
          <button type="button" className="fl-btn" onClick={() => nav.tab({ s: 'today' })}>再看看今天的花</button>
        </div>
      </div>
    ),
  };

  return (
    <div className={'mp fl' + (preview ? ' is-preview' : '')}>
      <StackView nav={nav} render={(t) => screens[t.s](t)} />
      {toast}
    </div>
  );
}

function Detail({ id, nav, onClose, onDone, showToast }) {
  const b = BOUQUETS.find((x) => x.id === id);
  const [size, setSize] = useState(1);
  const [how, setHow] = useState('同城配送');
  const [slot, setSlot] = useState(1);
  const [card, setCard] = useState('');
  const [preset, setPreset] = useState(null);
  const price = b.price + SIZES[size][1];
  return (
    <div className="mp-page fl-detail">
      <div className="fl-d-img">
        <motion.img src={pic(b.photo, 900)} alt={b.name} initial={{ scale: 1.08 }} animate={{ scale: 1 }} transition={{ duration: 1.1, ease: EASE }} />
        <NavBar title="" tone="light" clear onBack={nav.pop} onClose={onClose} />
      </div>
      <div className="fl-d-body">
        <div className="fl-d-head"><h2>{b.name}</h2><strong>{yuan(price)}</strong></div>
        <p className="fl-d-desc">{b.desc}。今天还剩 {b.left} 束。</p>

        <h4>大小</h4>
        <div className="fl-sizes" role="radiogroup" aria-label="大小">
          {SIZES.map(([s, add], i) => (
            <button key={s} type="button" role="radio" aria-checked={size === i} className={size === i ? 'on' : ''} onClick={() => setSize(i)}>
              <span className="fl-size-dot" style={{ width: 14 + i * 7, height: 14 + i * 7 }} />
              <b>{s}</b><em>{add ? '+' + add : '原价'}</em>
            </button>
          ))}
        </div>

        <h4>怎么拿</h4>
        <div className="fl-seg" role="group" aria-label="怎么拿">
          {['同城配送', '到店自取'].map((h) => (
            <button key={h} type="button" aria-pressed={how === h} className={how === h ? 'on' : ''} onClick={() => setHow(h)}>
              {how === h && <motion.span layoutId="fl-seg" className="fl-seg-pill" transition={{ type: 'spring', damping: 30, stiffness: 420 }} />}
              <span>{h}</span>
            </button>
          ))}
        </div>
        <div className="fl-slots">
          {SLOTS.map(([s, few], i) => (
            <button key={s} type="button" aria-pressed={slot === i} className={slot === i ? 'on' : ''} onClick={() => setSlot(i)}>
              <b>今天</b><span>{s}</span>{few && <em>仅剩 2 个</em>}
            </button>
          ))}
        </div>

        <h4>贺卡 <span>不会写？点一个，我们帮你写</span></h4>
        <div className="fl-card-tags">
          {Object.keys(CARDS).map((k) => (
            <button key={k} type="button" aria-pressed={preset === k} className={preset === k ? 'on' : ''} onClick={() => { setPreset(k); setCard(CARDS[k]); }}>{k}</button>
          ))}
        </div>
        <label className="fl-card">
          <span className="fl-card-paper">
            <textarea value={card} maxLength={60} rows={3} placeholder="想对 TA 说的话（店主手写在卡片上）" onChange={(e) => { setCard(e.target.value); setPreset(null); }} />
            <em>{card.length}/60</em>
          </span>
        </label>
      </div>
      <div className="fl-bar">
        <span><b>{yuan(price)}</b><em>{how === '同城配送' ? '3 公里内免运费' : '思明区 · 沙坡尾店'}</em></span>
        <button type="button" onClick={() => {
          showToast('演示页面，不会真的付款');
          onDone({ name: b.name, photo: b.photo, size: SIZES[size][0], how, slot: '今天 ' + SLOTS[slot][0], card: card.trim() });
        }}>下单</button>
      </div>
    </div>
  );
}
