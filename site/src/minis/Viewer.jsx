import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, animate, motion, useReducedMotion } from 'motion/react';
import { EASE } from './kit.jsx';
import { MiniHost } from './Device.jsx';
import { ALL, ORDER, WEB_ORDER } from './registry.js';
import { WebInBrowser, WebInPhone } from '../webs/Host.jsx';

/**
 * 演示小程序 / 演示官网预览。
 * 电脑：暗色毛玻璃背景 + 左侧说明 + 一台手机（官网是浏览器窗口，可切到手机版），从点击的缩略图放大出来。
 * 手机：直接全屏打开。小程序点右上角胶囊的 ◉ 退出，官网点右下角「退出演示」；安卓返回键也能退出。
 */

const Ctx = createContext({ open: () => {}, isOpen: false });
export const useMini = () => useContext(Ctx);

export function MiniProvider({ children }) {
  const [state, setState] = useState(null);
  const open = useCallback((key, src, start) => setState({ key, src: src || null, start, n: Date.now() }), []);
  const closed = useCallback(() => setState(null), []);
  const value = useMemo(() => ({ open, isOpen: !!state }), [open, state]);
  return (
    <Ctx.Provider value={value}>
      {children}
      {state && createPortal(<Viewer key={state.n} init={state} onClosed={closed} />, document.body)}
    </Ctx.Provider>
  );
}

const FULL_Q = '(max-width: 899px), (max-height: 620px)';
// 手机、平板上显示的是电脑版页面（见 index.html），弹窗也和电脑上一样，不全屏
const PC_TOUCH = typeof document !== 'undefined' && document.documentElement.classList.contains('pc-on-touch');
const BEZEL = 22;

function deviceSize() {
  const sh = Math.max(560, Math.min(844, window.innerHeight - 48 - BEZEL));
  const sw = Math.round(Math.min(390, Math.max(340, (sh * 390) / 844)));
  return { w: sw + BEZEL, h: sh + BEZEL };
}

const isFrame = (el) => !!(el && el.classList && (el.classList.contains('phone') || el.classList.contains('browser')));

const visible = (el) => {
  if (!el || !el.isConnected) return null;
  const r = el.getBoundingClientRect();
  if (r.width < 2 || r.bottom < 0 || r.top > window.innerHeight || r.right < 0 || r.left > window.innerWidth) return null;
  return r;
};

function Viewer({ init, onClosed }) {
  const reduce = useReducedMotion();
  const [full] = useState(() => !PC_TOUCH && window.matchMedia(FULL_Q).matches);
  const [key, setKey] = useState(init.key);
  const [start, setStart] = useState(init.start);
  const [run, setRun] = useState(0);
  const [size, setSize] = useState(deviceSize);
  const [hint, setHint] = useState(full);
  const rootRef = useRef(null);
  const backRef = useRef(null);
  const devRef = useRef(null);
  const panelRef = useRef(null);
  const closeBtnRef = useRef(null);
  const closing = useRef(false);
  const popped = useRef(false);
  const keyRef = useRef(key);
  keyRef.current = key;
  const lastFocus = useRef(typeof document !== 'undefined' ? document.activeElement : null);
  const meta = ALL[key];
  const isWeb = meta.type === 'web';
  const [view, setView] = useState('pc');
  const viewRef = useRef(view);
  viewRef.current = view;

  // 进场
  useLayoutEffect(() => {
    const dev = devRef.current;
    animate(backRef.current, { opacity: [0, 1] }, { duration: 0.4, ease: 'easeOut' });
    if (reduce) {
      // 减少动态效果：只淡入，不放大、不滑动
      animate(dev, { opacity: [0, 1] }, { duration: 0.3 });
      if (panelRef.current) animate(panelRef.current, { opacity: [0, 1] }, { duration: 0.3 });
    } else if (full) {
      animate(dev, { y: ['100%', '0%'] }, { type: 'spring', damping: 34, stiffness: 300, mass: 0.9 });
    } else {
      const to = dev.getBoundingClientRect();
      const src = isFrame(init.src) ? visible(init.src) : null;
      if (src) {
        const dx = src.left + src.width / 2 - (to.left + to.width / 2);
        const dy = src.top + src.height / 2 - (to.top + to.height / 2);
        animate(dev, { x: [dx, 0], y: [dy, 0], scale: [src.width / to.width, 1], opacity: [isWeb ? 0.5 : 1, 1] }, { duration: 0.75, ease: EASE });
        init.src.style.visibility = 'hidden';
      } else {
        animate(dev, { opacity: [0, 1], y: [28, 0], scale: [0.94, 1] }, { duration: 0.6, ease: EASE });
      }
      animate(panelRef.current, { opacity: [0, 1], x: [-24, 0] }, { duration: 0.6, ease: EASE, delay: 0.18 });
    }
    (full ? rootRef.current : closeBtnRef.current)?.focus({ preventScroll: true });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const finished = useRef(false);
  const finish = useCallback((after) => {
    if (finished.current) return;
    finished.current = true;
    if (init.src) init.src.style.visibility = '';
    onClosed();
    const f = lastFocus.current;
    if (f && f.focus && f.isConnected) f.focus({ preventScroll: true });
    if (!popped.current && window.history.state && window.history.state.miniViewer) {
      // 返回上一条历史时浏览器会恢复滚动位置，要等它恢复完再滚去联系区
      if (after) {
        let done = false;
        const go = () => { if (done) return; done = true; setTimeout(after, 30); };
        window.addEventListener('popstate', go, { once: true });
        setTimeout(go, 600);
      }
      window.history.back();
    } else if (after) setTimeout(after, 60);
  }, [init.src, onClosed]);

  const close = useCallback((after) => {
    if (closing.current) return;
    closing.current = true;
    const dev = devRef.current;
    // 兜底：标签页在后台时动画可能不走完，到点直接收尾
    setTimeout(() => finish(after), 800);
    animate(backRef.current, { opacity: 0 }, { duration: 0.35, delay: 0.12 });
    if (reduce) {
      if (panelRef.current) animate(panelRef.current, { opacity: 0 }, { duration: 0.25 });
      animate(dev, { opacity: 0 }, { duration: 0.25 }).then(() => finish(after));
      return;
    }
    if (full) {
      animate(dev, { y: '100%' }, { duration: 0.36, ease: [0.4, 0, 0.9, 0.5] }).then(() => finish(after));
      return;
    }
    animate(panelRef.current, { opacity: 0, x: -16 }, { duration: 0.25 });
    const sameFrame = keyRef.current === init.key && (ALL[init.key].type !== 'web' || viewRef.current === 'pc');
    const src = sameFrame && isFrame(init.src) ? visible(init.src) : null;
    if (src) {
      const to = dev.getBoundingClientRect();
      const dx = src.left + src.width / 2 - (to.left + to.width / 2);
      const dy = src.top + src.height / 2 - (to.top + to.height / 2);
      animate(dev, { x: dx, y: dy, scale: src.width / to.width }, { duration: 0.55, ease: EASE }).then(() => finish(after));
    } else {
      animate(dev, { opacity: 0, y: 20, scale: 0.94 }, { duration: 0.32, ease: EASE }).then(() => finish(after));
    }
  }, [full, reduce, init.key, init.src, finish]);

  // 锁住页面滚动
  useEffect(() => {
    const de = document.documentElement;
    const sw = window.innerWidth - de.clientWidth;
    const prev = [de.style.overflow, document.body.style.paddingRight];
    de.style.overflow = 'hidden';
    if (sw > 0) document.body.style.paddingRight = sw + 'px';
    return () => { de.style.overflow = prev[0]; document.body.style.paddingRight = prev[1]; };
  }, []);

  // 返回键 = 关闭
  useEffect(() => {
    if (!(window.history.state && window.history.state.miniViewer)) window.history.pushState({ miniViewer: true }, '');
    const onPop = () => { popped.current = true; close(); };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [close]);

  // Esc 关闭；Tab 不跑出弹窗
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (e.key !== 'Tab' || !rootRef.current) return;
      const list = Array.from(rootRef.current.querySelectorAll('button:not([disabled]), [href], input, textarea, [tabindex]:not([tabindex="-1"])'))
        .filter((el) => el.offsetParent !== null || el === document.activeElement);
      if (!list.length) return;
      const first = list[0];
      const last = list[list.length - 1];
      if (e.shiftKey && (document.activeElement === first || !rootRef.current.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (document.activeElement === last || !rootRef.current.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [close]);

  useEffect(() => {
    if (full) return undefined;
    const f = () => setSize(deviceSize());
    window.addEventListener('resize', f);
    return () => window.removeEventListener('resize', f);
  }, [full]);

  useEffect(() => {
    if (!hint) return undefined;
    const t = setTimeout(() => setHint(false), 3200);
    return () => clearTimeout(t);
  }, [hint]);

  const pick = (k) => { if (k === key) return; setKey(k); setStart(undefined); setRun((r) => r + 1); };
  const label = meta.name + (isWeb ? '（演示官网）' : '（演示小程序）');
  const restart = () => { setStart(init.key === key ? init.start : undefined); setRun((r) => r + 1); };
  const toContact = () => close(() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  const onCloseApp = () => close();

  if (full) {
    return (
      <div className="mv full" ref={rootRef} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1}>
        <div className="mv-backdrop" ref={backRef} />
        <div className="mv-full" ref={devRef}>
          {isWeb
            ? <WebInPhone key={key + run} app={key} start={start} full />
            : <MiniHost key={key + run} app={key} start={start} onClose={onCloseApp} full frame={false} />}
          {isWeb && (
            <button type="button" className="mv-exit" onClick={() => close()}>退出演示
              <svg width="12" height="12" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 2l10 10M12 2 2 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            </button>
          )}
          <AnimatePresence>
            {hint && (
              <motion.div className={'mv-hint' + (isWeb ? ' web' : '')} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.35, ease: EASE, delay: 0.5 }}>
                {isWeb ? '演示官网 · 点右下角退出' : '演示小程序 · 点右上角 ◉ 退出'}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    );
  }

  return (
    <div className="mv" ref={rootRef} role="dialog" aria-modal="true" aria-label={label} style={{ '--mv-glow': meta.glow, '--mv-dot': meta.dot }}>
      <div className="mv-backdrop" ref={backRef} onClick={() => close()} />
      <button type="button" className="mv-close" ref={closeBtnRef} onClick={() => close()} aria-label="关闭预览">
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 3l12 12M15 3 3 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
      </button>
      <span className="mv-close-k" aria-hidden="true">Esc</span>

      <div className={'mv-stage' + (isWeb && view === 'pc' ? ' web-pc' : '')} onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
        <div className="mv-panel" ref={panelRef}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={key} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.3, ease: EASE }} style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
              <div>
                <span className="mv-kicker">{isWeb ? '演示官网 · 可以直接点' : '演示小程序 · 可以直接点'}</span>
                <h2 className="mv-title">{meta.name}</h2>
                <span className="mv-meta">{meta.city} · {meta.kind}</span>
              </div>
              <div className="mv-block">
                <h4>为这家店专门做的</h4>
                <ul className="mv-made">{meta.made.map((t) => <li key={t}>{t}</li>)}</ul>
              </div>
              <div className="mv-block">
                <h4>试试看</h4>
                <ol className="mv-try">{meta.try.map((t) => <li key={t}>{t}</li>)}</ol>
              </div>
            </motion.div>
          </AnimatePresence>

          {isWeb && (
            <div className="mv-view" role="group" aria-label="看哪个版本">
              {[['pc', '电脑上看'], ['phone', '手机上看']].map(([v, t]) => (
                <button key={v} type="button" aria-pressed={view === v} className={view === v ? 'on' : ''} onClick={() => setView(v)}>
                  {view === v && <motion.span layoutId="mv-view" className="mv-view-pill" transition={{ type: 'spring', damping: 30, stiffness: 380 }} />}
                  <span>{t}</span>
                </button>
              ))}
            </div>
          )}

          <div className="mv-block">
            <h4>换一家看看</h4>
            {[['小程序', ORDER], ['官网', WEB_ORDER]].map(([g, list]) => (
              <div key={g} className="mv-switch">
                <span className="mv-switch-l">{g}</span>
                {list.map((k) => (
                  <button key={k} type="button" aria-current={k === key ? 'true' : undefined} onClick={() => pick(k)}>
                    <i style={{ background: ALL[k].dot }} />{ALL[k].name}
                  </button>
                ))}
              </div>
            ))}
          </div>

          <div className="mv-actions">
            <button type="button" className="mv-cta" onClick={toContact}>我也想要一个
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="M13 6l6 6-6 6" /></svg>
            </button>
            <button type="button" className="mv-ghost" onClick={restart}>从头再点一遍</button>
          </div>
          <p className="mv-fine">{isWeb ? '店铺为演示，表单不会真的发送。图片视频来自 Pexels / Unsplash 等图库。' : '店铺为演示，不会真的下单或付款。图片来自 Pexels / Unsplash 等图库。'}</p>
        </div>

        <div className="mv-slot" ref={devRef}>
          {isWeb && view === 'pc' ? (
            <motion.div key="pc" className="mv-browser" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.45, ease: EASE }}>
              <AnimatePresence initial={false}>
                <motion.div key={key + '-' + run} className="mv-app" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35, ease: EASE }}>
                  <WebInBrowser app={key} start={start} />
                </motion.div>
              </AnimatePresence>
            </motion.div>
          ) : (
            <motion.div key="phone" className="mv-device" style={{ '--dw': size.w + 'px', '--dh': size.h + 'px' }} initial={isWeb ? { opacity: 0, scale: 0.97 } : false} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.45, ease: EASE }}>
              <div className="mv-screen">
                <AnimatePresence initial={false}>
                  <motion.div key={key + '-' + run + '-' + isWeb} className="mv-app" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35, ease: EASE }}>
                    {isWeb ? <WebInPhone app={key} start={start} /> : <MiniHost app={key} start={start} onClose={onCloseApp} />}
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
