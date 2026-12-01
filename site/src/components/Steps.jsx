import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import { STEPS } from '../data/content.js';
import { Reveal } from './ui.jsx';
import { useAmbient } from './Ambient.jsx';

/** 第 i 段连线：滚动到对应区间时从左往右（竖排时从上往下）亮起来 */
function Link({ p, i, n, vertical }) {
  const v = useTransform(p, [i / (n - 1), (i + 1) / (n - 1)], [0, 1], { clamp: true });
  return <span className="step-link" aria-hidden="true"><motion.i style={vertical ? { scaleY: v } : { scaleX: v }} /></span>;
}

/** 圆圈：连线走到它时，边框从暗变亮 */
function Num({ p, i, n, children }) {
  const at = i / (n - 1);
  const border = useTransform(p, [Math.max(0, at - 0.06), at], ['rgba(255, 255, 255, 0.18)', 'rgba(255, 255, 255, 0.85)'], { clamp: true });
  return <motion.span className="step-n" aria-hidden="true" style={{ borderColor: border }}>{children}</motion.span>;
}

export default function Steps() {
  const ref = useRef(null);
  const secRef = useRef(null);
  useAmbient(secRef, 'flower-06');
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 80%', 'end 55%'] });
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });
  const [vertical, setVertical] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 900px)');
    const f = () => setVertical(mq.matches);
    f();
    mq.addEventListener ? mq.addEventListener('change', f) : mq.addListener(f);
    return () => (mq.removeEventListener ? mq.removeEventListener('change', f) : mq.removeListener(f));
  }, []);

  return (
    <section className="sec sec-night" id="steps" aria-label="合作流程" ref={secRef}>
      <div className="wrap">
        <Reveal className="sec-head">
          <span className="kicker">合作流程</span>
          <h2 className="h2"><span className="ph">三步交付上线，</span><span className="soft">全程不用你费心。</span></h2>
        </Reveal>
        <div className="steps" ref={ref} role="list">
          {STEPS.map((s, i) => (
            <Reveal key={s.n} className="step" delay={i * 0.1} role="listitem">
              <Num p={p} i={i} n={STEPS.length}>{s.n}</Num>
              {i < STEPS.length - 1 && <Link p={p} i={i} n={STEPS.length} vertical={vertical} />}
              <div className="step-body">
                <h3>{s.title}</h3>
                <p><b>你：</b>{s.you}</p>
                <p><b>我们：</b>{s.us}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
