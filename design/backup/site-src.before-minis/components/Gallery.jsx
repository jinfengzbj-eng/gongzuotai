import { useCallback, useEffect, useRef } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import AutoScroll from 'embla-carousel-auto-scroll';
import { useReducedMotion } from 'motion/react';
import { CASES } from '../data/content.js';
import { img } from '../data/media.js';
import { Arrow, Browser, Phone, Reveal } from './ui.jsx';
import { useAmbient } from './Ambient.jsx';

export default function Gallery() {
  const reduce = useReducedMotion();
  const secRef = useRef(null);
  useAmbient(secRef, 'coffee-03');
  const [viewportRef, api] = useEmblaCarousel(
    { loop: true, dragFree: true, align: 'start' },
    reduce ? [] : [AutoScroll({ speed: 0.6, startDelay: 800, stopOnInteraction: false, stopOnMouseEnter: true, stopOnFocusIn: true })]
  );
  const resumeRef = useRef(null);
  // 点箭头时先停下自动滚动，否则两者会互相抵消；4 秒后恢复
  const nudge = useCallback((dir) => {
    if (!api) return;
    const auto = api.plugins()?.autoScroll;
    if (auto && auto.isPlaying()) auto.stop();
    if (dir < 0) api.scrollPrev(); else api.scrollNext();
    clearTimeout(resumeRef.current);
    if (auto) resumeRef.current = setTimeout(() => auto.play(), 4000);
  }, [api]);
  useEffect(() => () => clearTimeout(resumeRef.current), []);
  const prev = useCallback(() => nudge(-1), [nudge]);
  const next = useCallback(() => nudge(1), [nudge]);

  return (
    <section className="sec" id="cases" aria-label="做过的店" ref={secRef}>
      <div className="wrap">
        <Reveal className="sec-head">
          <span className="kicker">做过的店</span>
          <h2 className="h2"><span className="ph">一眼就能看出，</span><span className="soft">是哪家店。</span></h2>
          <p className="sub">咖啡馆、美甲店、面馆、民宿……每一家的小程序和官网都是单独做的，颜色、结构、功能都跟着店走。</p>
        </Reveal>
      </div>

      <Reveal className="gallery" delay={0.1}>
        <div className="gallery-viewport" ref={viewportRef} style={{ overflow: 'hidden', paddingLeft: 'max(var(--gutter), calc((100vw - var(--maxw)) / 2 + var(--gutter)))' }}>
          <div className="gallery-track">
            {[...CASES, ...CASES].map((c, i) => (
              <article className="case" key={i} aria-hidden={i >= CASES.length ? 'true' : undefined}>
                <div className="case-media">
                  <img className="graded" src={img(c.photo, 900)} alt={i < CASES.length ? c.shop + '（演示）门店氛围图' : ''} loading="lazy" />
                  <div className="grade-layer" />
                  <div className="case-shade" />
                  <span className="demo-tag">演示</span>
                  <div className="case-device">
                    {c.kind === '官网'
                      ? <Browser skin={c.skin} shop={c.shop} line={c.line} />
                      : <Phone size="sm" skin={c.skin} shop={c.shop} tag={c.tags[0]} line={c.line} rows={[]} swapKey={0} />}
                  </div>
                </div>
                <div className="case-meta">
                  <h3>{c.shop}</h3>
                  <span>{c.city} · {c.kind}</span>
                </div>
                <div className="case-tags">{c.tags.map((t) => <span key={t}>{t}</span>)}</div>
              </article>
            ))}
          </div>
        </div>
      </Reveal>

      <div className="wrap">
        <div className="gallery-foot">
          <p>以上为演示店铺，用于展示设计方向；真实案例上线后替换。</p>
          <div className="arrows">
            <button type="button" className="arrow" onClick={prev} aria-label="上一家"><Arrow dir="left" /></button>
            <button type="button" className="arrow" onClick={next} aria-label="下一家"><Arrow /></button>
          </div>
        </div>
      </div>
    </section>
  );
}
