import { useCallback, useEffect, useRef } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import AutoScroll from 'embla-carousel-auto-scroll';
import { useReducedMotion } from 'motion/react';
import { CASES } from '../data/content.js';
import { img } from '../data/media.js';
import { Arrow, Reveal } from './ui.jsx';
import { WebThumb } from '../webs/Host.jsx';
import { MiniThumb } from '../minis/Device.jsx';
import { useMini } from '../minis/Viewer.jsx';
import { BY_SHOP } from '../minis/registry.js';
import { useAmbient } from './Ambient.jsx';

export default function Gallery() {
  const reduce = useReducedMotion();
  const mini = useMini();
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
  // 预览打开时停下自动滚动，关上后接着滚
  useEffect(() => {
    const auto = api && api.plugins()?.autoScroll;
    if (!auto) return;
    if (mini.isOpen) auto.stop(); else if (!auto.isPlaying()) auto.play();
  }, [api, mini.isOpen]);
  // 画廊一直在自动滚动，Embla 会把"滚动中的第一次点击"当成"停下"吞掉，
  // 所以在捕获阶段先处理；按下到松开移动超过 8px 算拖动，不打开
  const downRef = useRef(null);
  const onDown = (e) => { downRef.current = { x: e.clientX, y: e.clientY }; };
  const openCase = (e, key) => {
    const d = downRef.current;
    downRef.current = null;
    if (e.detail !== 0 && d && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 8) return; // detail 0 = 键盘回车
    mini.open(key, e.currentTarget.parentElement.querySelector('.phone, .browser'));
  };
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
            {[...CASES, ...CASES].map((c, i) => {
              const key = BY_SHOP[c.shop];
              const isWeb = c.kind === '官网';
              const dup = i >= CASES.length;
              return (
              <article className={'case' + (key ? ' has-mini' : '') + (isWeb ? ' is-web' : '')} key={i} aria-hidden={dup ? 'true' : undefined}>
                <div className="case-media">
                  <img className="graded" src={img(c.photo, 900)} alt={i < CASES.length ? c.shop + '（演示）门店氛围图' : ''} loading="lazy" />
                  <div className="grade-layer" />
                  <div className="case-shade" />
                  <span className="demo-tag">演示</span>
                  <div className="case-device">
                    {isWeb ? <WebThumb app={key} /> : <MiniThumb app={key} size="sm" lazy />}
                  </div>
                  {key && (
                    <>
                      <button type="button" className="case-hit" tabIndex={dup ? -1 : undefined} onPointerDown={onDown} onClickCapture={(e) => openCase(e, key)} aria-label={'打开' + c.shop + (isWeb ? '的演示官网' : '的演示小程序')} />
                      <span className="open-pill case-try" aria-hidden="true">点开试试<i><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="M13 6l6 6-6 6" /></svg></i></span>
                    </>
                  )}
                </div>
                <div className="case-meta">
                  <h3>{c.shop}</h3>
                  <span>{c.city} · {c.kind}</span>
                </div>
                <div className="case-tags">{c.tags.map((t) => <span key={t}>{t}</span>)}</div>
              </article>
              );
            })}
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
