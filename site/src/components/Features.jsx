import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { FEATURES } from '../data/content.js';
import { img } from '../data/media.js';
import { EASE, Reveal } from './ui.jsx';
import { useAmbient } from './Ambient.jsx';
import { useMini } from '../minis/Viewer.jsx';
import { useSwipe } from './Hero.jsx';

export default function Features() {
  const [active, setActive] = useState(0);
  const mini = useMini();
  const swipe = useSwipe(() => setActive((i) => (i + 1) % FEATURES.length), () => setActive((i) => (i - 1 + FEATURES.length) % FEATURES.length));
  const f = FEATURES[active];
  const secRef = useRef(null);
  useAmbient(secRef, f.photo);

  return (
    <section className="sec sec-tint" id="features" aria-label="功能介绍" ref={secRef}>
      <div className="wrap">
        <Reveal className="sec-head">
          <span className="kicker">功能介绍</span>
          <h2 className="h2"><span className="ph">需要什么就配什么，</span><span className="soft">不堆砌多余功能。</span></h2>
        </Reveal>

        <Reveal delay={0.05}>
          <div className="tabs" role="tablist" aria-label="功能">
            {FEATURES.map((x, i) => (
              <button key={x.key} type="button" role="tab" className="tab" aria-selected={i === active} aria-controls="feature-panel" onClick={() => setActive(i)}>
                {x.label}
              </button>
            ))}
          </div>
        </Reveal>

        <Reveal className="feature" delay={0.1} id="feature-panel" role="tabpanel">
          <div className="stage" {...swipe}>
            <AnimatePresence initial={false}>
              <motion.img
                key={f.photo}
                className="stage-img graded"
                src={img(f.photo, 1800)}
                alt=""
                initial={{ opacity: 0, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.9, ease: EASE }}
              />
            </AnimatePresence>
            <div className="grade-layer" />
            <div className="grain" />
            <AnimatePresence mode="wait">
              <motion.div key={f.key} initial="hide" animate="show" exit="out" style={{ position: 'absolute', inset: 0 }}>
                {f.cards.map((c, i) => (
                  <motion.div
                    key={i}
                    className={'float fp' + i}
                    variants={{
                      hide: { opacity: 0, y: 24 },
                      show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE, delay: 0.2 + i * 0.12 } },
                      out: { opacity: 0, y: -12, transition: { duration: 0.25 } },
                    }}
                  >
                    <div className="bob" style={{ display: 'flex', alignItems: 'center', gap: 'inherit', animationDelay: i * 0.7 + 's' }}>
                      <span className="dot" style={{ background: c.dot }} />
                      <div><small>{c.small}</small><b>{c.big}</b></div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="feature-text">
            <AnimatePresence mode="wait">
              <motion.div key={f.key} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.4, ease: EASE }} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {/* 按逗号分成几段、每段不拆开：放不下时整段换行，不会把最后一两个字单独挤到下一行 */}
                <h3>{f.title.split('，').map((s, i, a) => <span key={i} className="ph">{s}{i < a.length - 1 ? '，' : ''}</span>)}</h3>
                <p>{f.desc}</p>
                {f.try && (
                  <button type="button" className="feature-try" onClick={(e) => mini.open(f.try.mini, e.currentTarget, f.try.start)}>
                    {f.try.label}
                    <i><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="M13 6l6 6-6 6" /></svg></i>
                  </button>
                )}
              </motion.div>
            </AnimatePresence>
            <span className="feature-note">{f.note || '卡片里的店铺和数字均为演示'}</span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
