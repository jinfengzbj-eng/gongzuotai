import { useRef } from 'react';
import { motion } from 'motion/react';
import { useAmbient } from './Ambient.jsx';
import { CARE } from '../data/content.js';
import { EASE, Reveal } from './ui.jsx';

const inView = { once: true, margin: '0px 0px -60px 0px' };

function Bar({ to, delay = 0 }) {
  return (
    <span className="ptrack">
      <motion.i initial={{ scaleX: 0 }} whileInView={{ scaleX: to }} viewport={inView} transition={{ duration: 1.4, ease: EASE, delay }} />
    </span>
  );
}

function Viz({ k }) {
  if (k === 'icp') {
    return (
      <div className="viz progress">
        <div className="prow done"><span>材料预检</span><Bar to={1} /><em>✓ 完成</em></div>
        <div className="prow"><span>提交管局</span><Bar to={0.62} delay={0.2} /><em>审核中</em></div>
        <div className="prow"><span>人脸核验</span><Bar to={0.3} delay={0.4} /><em>手机扫码即可</em></div>
      </div>
    );
  }
  if (k === 'chat') {
    const msgs = [
      ['me', '最近有新活动，首页帮我加个展示栏'],
      ['us', '好的，今晚调好版面，改完发截图给你确认'],
      ['us', '已改好 ✓'],
    ];
    return (
      <div className="viz chat">
        {msgs.map(([who, t], i) => (
          <motion.div key={i} className={'bubble ' + who} initial={{ opacity: 0, y: 12, scale: 0.96 }} whileInView={{ opacity: 1, y: 0, scale: 1 }} viewport={inView} transition={{ duration: 0.5, ease: EASE, delay: 0.3 + i * 0.6 }}>
            {t}
          </motion.div>
        ))}
      </div>
    );
  }
  const rows = {
    review: [['提交审核 · v1.2', true], ['审核通过 · 已发布', true]],
    cert: [['SSL 证书 · 12 月 1 日自动续签', true], ['域名 · 已续 1 年', true]],
    ops: [['高峰访问激增 → 已自动扩容保障', true]],
  }[k];
  return (
    <div className="viz status">
      {k === 'ops' && <div className="srow"><span className="pulse" />运行正常 · 全天实时状态巡检中</div>}
      {rows.map(([t], i) => (
        <motion.div key={i} className="srow" initial={{ opacity: 0, x: -12 }} whileInView={{ opacity: 1, x: 0 }} viewport={inView} transition={{ duration: 0.5, ease: EASE, delay: 0.2 + i * 0.15 }}>
          <span className="ok">✓</span>{t}
        </motion.div>
      ))}
    </div>
  );
}

export default function Care() {
  const secRef = useRef(null);
  useAmbient(secRef, 'stay-01');
  return (
    <section className="sec sec-tint" id="care" aria-label="代办服务" ref={secRef}>
      <div className="wrap">
        <Reveal className="sec-head">
          <span className="kicker">代办服务</span>
          <h2 className="h2"><span className="ph">你只管专注经营，</span><span className="soft">繁琐手续与维护交给我们。</span></h2>
        </Reveal>
        <div className="bento">
          {CARE.map((c, i) => (
            <Reveal key={c.key} className={'tile t-' + c.key} delay={(i % 3) * 0.07}>
              <h3>{c.title}</h3>
              <p>{c.desc}</p>
              <Viz k={c.key} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
