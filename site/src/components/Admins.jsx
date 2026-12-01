import { useRef } from 'react';
import { motion } from 'motion/react';
import { useAmbient } from './Ambient.jsx';
import { img } from '../data/media.js';
import { EASE, Reveal } from './ui.jsx';

function CoffeePanel() {
  return (
    <div className="panel dark" aria-hidden="true">
      <div className="pnav"><b>山野咖啡</b><span style={{ color: '#1B1D1A', background: '#EFE7DA', padding: '0 8px', borderRadius: 6 }}>出杯台</span><span>菜单</span><span>储值</span><span>会员</span></div>
      <div className="pcols">
        <div className="pcol">待制作<i style={{ background: '#EFE7DA' }} /><i style={{ background: '#EFE7DA' }} /><i style={{ background: '#EFE7DA' }} /></div>
        <div className="pcol">制作中<i style={{ background: '#C8643B' }} /><i style={{ background: '#C8643B', opacity: .7 }} /></div>
        <div className="pcol">待取<i style={{ background: '#7E9A6B' }} /><i style={{ background: '#7E9A6B' }} /></div>
      </div>
    </div>
  );
}

function SalonPanel() {
  const cols = [
    [['#E7C9C0', 14], ['#D7B3C6', 50], ['#fff', 30], ['#CBD6C4', 40]],
    [['#E7C9C0', 14], ['#fff', 24], ['#CBD6C4', 70], ['#D7B3C6', 30]],
    [['#E7C9C0', 14], ['#D7B3C6', 80], ['#fff', 40]],
    [['#E7C9C0', 14], ['#fff', 40], ['#CBD6C4', 44], ['#EFD9D3', 50]],
  ];
  return (
    <div className="panel light" aria-hidden="true">
      <div className="prail"><i /><i /><i /><i /></div>
      <div className="pgrid">
        {cols.map((c, i) => <div key={i}>{c.map(([bg, h], j) => <i key={j} style={{ background: bg, height: h }} />)}</div>)}
      </div>
    </div>
  );
}

export default function Admins() {
  const secRef = useRef(null);
  useAmbient(secRef, 'coffee-05');
  const side = (x) => ({
    initial: { opacity: 0, x },
    whileInView: { opacity: 1, x: 0 },
    viewport: { once: true, margin: '0px 0px -80px 0px' },
    transition: { duration: 0.9, ease: EASE },
  });
  return (
    <section className="sec" id="admin" aria-label="管理后台" ref={secRef}>
      <div className="wrap">
        <Reveal className="sec-head">
          <span className="kicker">管理后台</span>
          <h2 className="h2"><span className="ph">没有复杂难懂的操作，</span><span className="ph">轻松上手无门槛。</span></h2>
          <p className="sub">改商品、接订单、调排期、看留资，后台界面全按你的工作习惯精简定制。</p>
        </Reveal>
        <div className="admins">
          <motion.div className="admin" {...side(-48)}>
            <img className="graded" src={img('coffee-05', 1400)} alt="" loading="lazy" />
            <div className="admin-shade" />
            <CoffeePanel />
            <div className="admin-cap"><b>山野咖啡</b><span>点单类后台样板 · 实时同步进度，点击即可出单</span></div>
          </motion.div>
          <motion.div className="admin" {...side(48)}>
            <img className="graded" src={img('nail-03', 1400)} alt="" loading="lazy" />
            <div className="admin-shade" />
            <SalonPanel />
            <div className="admin-cap"><b>青禾美甲</b><span>预约类后台样板 · 直观管理档期，改期调班更顺手</span></div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
