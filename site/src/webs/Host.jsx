import { useEffect, useRef, useState } from 'react';
import { WEBS } from '../minis/registry.js';
import { StatusBar } from '../minis/Device.jsx';

/** 电脑版：浏览器窗口（红黄绿 + 地址栏）里跑官网 */
export function WebInBrowser({ app, start, preview = false }) {
  const w = WEBS[app];
  const App = w.comp;
  return (
    <div className="wb">
      <div className="wb-bar" aria-hidden="true">
        <span className="wb-dots"><i /><i /><i /></span>
        <span className="wb-arrows">‹ ›</span>
        <span className="wb-url">
          <svg width="10" height="12" viewBox="0 0 10 12"><rect x="1" y="5" width="8" height="6.5" rx="1.4" fill="currentColor" /><path d="M3 5V3.6a2 2 0 0 1 4 0V5" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
          {w.url}
        </span>
        <span className="wb-sp" />
      </div>
      <div className="wb-view"><App preview={preview} start={start} /></div>
    </div>
  );
}

/** 手机版：状态栏 + 官网 + 底部地址栏（像手机浏览器）；full = 真手机全屏，不画这些 */
export function WebInPhone({ app, start, preview = false, full = false }) {
  const w = WEBS[app];
  const App = w.comp;
  if (full) return <div className="wp full"><App preview={preview} start={start} /></div>;
  return (
    <div className="mp-host wp">
      <div className="wp-top" />
      <div className="wp-view"><App preview={preview} start={start} /></div>
      <div className="wp-bar" aria-hidden="true"><span className="wp-pill"><small>aA</small>{w.url}<small>↻</small></span></div>
      <StatusBar tone="dark" />
      <span className="dv-island" aria-hidden="true" />
      <span className="dv-homebar" aria-hidden="true" />
    </div>
  );
}

/** 首页画廊里的官网缩略图：按 1280×800 渲染后缩小进卡片 */
export function WebThumb({ app }) {
  const ref = useRef(null);
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (show || !ref.current) return undefined;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShow(true); io.disconnect(); } }, { rootMargin: '200px' });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [show]);
  return (
    <div ref={ref} className="browser live" aria-hidden="true">
      <div className="browser-bar"><i /><i /><i /><span>{WEBS[app].url}</span></div>
      <div className="browser-view">
        {show && <div className="ws-thumb" inert><WebInnerOnly app={app} /></div>}
      </div>
    </div>
  );
}

function WebInnerOnly({ app }) {
  const App = WEBS[app].comp;
  return <App preview />;
}
