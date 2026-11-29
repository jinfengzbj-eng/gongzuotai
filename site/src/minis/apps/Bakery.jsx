import { useState } from 'react';
import { motion } from 'motion/react';
import { CheckMark, EASE, NavBar, StackView, listIn, pic, useStack, useToast, yuan } from '../kit.jsx';

/* 麦田烘焙：熟客最关心"几点出炉"。首页是今日出炉时刻表，加蛋糕预订和集章卡。 */

const BAKES = [
  { t: '07:30', name: '碱水结', state: 'done' },
  { t: '10:00', name: '可颂', state: 'done' },
  { t: '11:30', name: '肉桂卷', state: 'soon', note: '还有 22 分钟' },
  { t: '15:00', name: '牛奶吐司', state: 'later' },
];
const NEWS = [
  { id: 'n1', name: '葡式蛋挞', price: 8, photo: 'bake-06', tag: '刚出炉' },
  { id: 'n2', name: '焦糖布丁挞', price: 9, photo: 'bake-07' },
  { id: 'n3', name: '莓果软欧', price: 18, photo: 'bake-03' },
  { id: 'n4', name: '藤篮乡村欧包', price: 22, photo: 'bake-05', tag: '周末限定' },
];
const DATES = [['12/20', '周日', false], ['12/21', '周一', false], ['12/22', '周二', true], ['12/23', '周三', false], ['12/24', '周四', true], ['12/25', '周五', false]];

export default function Bakery({ onClose = () => {}, preview = false, start = 'home' }) {
  const nav = useStack({ s: start });
  const [toast, showToast] = useToast();
  const [bag, setBag] = useState(0);
  const [done, setDone] = useState(null);

  const screens = {
    home: () => (
      <div className="mp-page bk-home">
        <NavBar title="麦田烘焙" onClose={onClose} />
        <div className="bk-pad">
          <div className="bk-oven">
            <div className="bk-oven-h"><h3>今日出炉</h3><span>宁波 · 鼓楼店</span></div>
            <div className="bk-times">
              <span className="bk-track" aria-hidden="true"><motion.i initial={{ scaleX: 0 }} animate={{ scaleX: 0.52 }} transition={{ duration: 1.2, ease: EASE, delay: 0.2 }} /></span>
              {BAKES.map((b) => (
                <div key={b.t} className={'bk-time ' + b.state}>
                  <i />
                  <b>{b.t}</b>
                  <span>{b.name}</span>
                  <em>{b.state === 'done' ? '已出炉' : b.state === 'soon' ? b.note : '下午'}</em>
                </div>
              ))}
            </div>
            <button type="button" className="bk-remind" onClick={() => showToast('肉桂卷出炉时提醒你')}>肉桂卷出炉提醒我</button>
          </div>

          <button type="button" className="bk-xmas" onClick={() => nav.push({ s: 'cake' })}>
            <img src={pic('bake-04', 900)} alt="" />
            <span className="bk-xmas-shade" />
            <span className="bk-xmas-t"><em>12 月 20 日起可取 · 每天限 20 盒</em><b>圣诞礼盒开订</b></span>
            <span className="bk-xmas-go">去预订</span>
          </button>

          <div className="bk-sec-h"><h3>这周新品</h3>{bag > 0 && <span className="bk-bag">已选 {bag} 个 · 到店自取</span>}</div>
          <div className="bk-grid">
            {NEWS.map((n, i) => (
              <motion.div key={n.id} className="bk-card" {...listIn(i, 0.1)}>
                <span className="bk-card-img"><img src={pic(n.photo, 500)} alt="" />{n.tag && <em>{n.tag}</em>}</span>
                <b>{n.name}</b>
                <div><strong>{yuan(n.price)}</strong><button type="button" aria-label={'要一个 ' + n.name} onClick={() => { setBag((x) => x + 1); showToast('已加入，到店自取'); }}>+</button></div>
              </motion.div>
            ))}
          </div>

          <div className="bk-stamps">
            <div><h3>集章卡</h3><span>再集 1 个章，送一个可颂</span></div>
            <div className="bk-stamp-row">
              {Array.from({ length: 6 }).map((_, i) => (
                <motion.i key={i} className={i < 5 ? 'on' : ''} initial={i < 5 ? { scale: 1.6, rotate: -20, opacity: 0 } : false} animate={{ scale: 1, rotate: i < 5 ? -8 + i * 4 : 0, opacity: 1 }} transition={{ duration: 0.4, ease: EASE, delay: 0.3 + i * 0.08 }}>
                  {i < 5 ? '麦' : i + 1}
                </motion.i>
              ))}
            </div>
          </div>
        </div>
      </div>
    ),
    cake: () => <Cake nav={nav} onClose={onClose} onDone={(d) => { showToast('演示页面，不会真的付款'); setDone(d); nav.replace({ s: 'done' }); }} />,
    done: () => (
      <div className="mp-page bk-done">
        <NavBar title="" onClose={onClose} />
        <div className="bk-done-in">
          <CheckMark color="#8A4B1F" size={76} />
          <h2>预订好了</h2>
          <p>取货前一天会提醒你，尾款到店付（演示，没有真的扣款）</p>
          {done && (
            <div className="bk-sum">
              <div><span>礼盒</span><b>{done.flavor} · {done.size}</b></div>
              <div><span>取货</span><b>{done.date} {done.time}</b></div>
              <div><span>卡片</span><b>{done.text || '不写卡片'}</b></div>
              <div><span>已付定金</span><b>{yuan(50)}</b></div>
            </div>
          )}
          <button type="button" className="bk-btn" onClick={() => nav.tab({ s: 'home' })}>回首页</button>
        </div>
      </div>
    ),
  };

  return (
    <div className={'mp bk' + (preview ? ' is-preview' : '')}>
      <StackView nav={nav} render={(t) => screens[t.s](t)} />
      {toast}
    </div>
  );
}

function Cake({ nav, onClose, onDone }) {
  const [size, setSize] = useState(0);
  const [flavor, setFlavor] = useState('原味栗子');
  const [date, setDate] = useState(0);
  const [time, setTime] = useState('下午 14–18 点');
  const [text, setText] = useState('圣诞快乐');
  const sizes = [['6 只装', 168, '2–4 人分'], ['9 只装', 238, '5–8 人分']];
  return (
    <div className="mp-page bk-cake">
      <div className="bk-cake-img">
        <motion.img src={pic('bake-04', 900)} alt="" initial={{ scale: 1.08 }} animate={{ scale: 1 }} transition={{ duration: 1.1, ease: EASE }} />
        <NavBar title="" tone="light" clear onBack={nav.pop} onClose={onClose} />
        <div className="bk-plaque" aria-label="卡片预览"><motion.span key={text} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}>{text || ' '}</motion.span></div>
      </div>
      <div className="bk-cake-body">
        <h2>圣诞栗子挞礼盒</h2>
        <p className="bk-desc">栗子奶油配一颗巧克力，撒一层糖粉，每天限做 20 盒。</p>
        <h4>规格</h4>
        <div className="bk-sizes" role="radiogroup" aria-label="规格">
          {sizes.map(([s, p, n], i) => (
            <button key={s} type="button" role="radio" aria-checked={size === i} className={size === i ? 'on' : ''} onClick={() => setSize(i)}>
              <b>{s}</b><span>{n}</span><strong>{yuan(p)}</strong>
            </button>
          ))}
        </div>
        <h4>口味</h4>
        <div className="bk-pills">
          {['原味栗子', '栗子配可可', '栗子配榛子'].map((f) => <button key={f} type="button" aria-pressed={flavor === f} className={flavor === f ? 'on' : ''} onClick={() => setFlavor(f)}>{f}</button>)}
        </div>
        <h4>哪天取</h4>
        <div className="bk-dates">
          {DATES.map(([d, w, full], i) => (
            <button key={d} type="button" disabled={full} aria-pressed={date === i} className={(date === i ? 'on' : '') + (full ? ' full' : '')} onClick={() => setDate(i)}>
              <span>{w}</span><b>{d}</b>{full && <em>约满</em>}
            </button>
          ))}
        </div>
        <div className="bk-pills">
          {['上午 10–12 点', '下午 14–18 点'].map((x) => <button key={x} type="button" aria-pressed={time === x} className={time === x ? 'on' : ''} onClick={() => setTime(x)}>{x}</button>)}
        </div>
        <h4>礼盒卡片上写什么</h4>
        <label className="bk-input">
          <input value={text} maxLength={10} onChange={(e) => setText(e.target.value)} placeholder="最多 10 个字" />
          <em>{text.length}/10</em>
        </label>
      </div>
      <div className="bk-bar">
        <span><b>{yuan(sizes[size][1])}</b><em>先付定金 ¥50，余下到店付</em></span>
        <button type="button" onClick={() => onDone({ size: sizes[size][0], flavor, date: DATES[date][0] + ' ' + DATES[date][1], time, text: text.trim() })}>付定金 ¥50</button>
      </div>
    </div>
  );
}
