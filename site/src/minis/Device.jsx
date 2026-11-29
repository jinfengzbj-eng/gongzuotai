import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { DeviceCtx, EASE } from './kit.jsx';
import { MINIS } from './registry.js';

/** iPhone 状态栏（演示用，时间固定） */
export function StatusBar({ tone }) {
  return (
    <div className={'dv-status' + (tone === 'light' ? ' light' : '')} aria-hidden="true">
      <span>11:08</span>
      <span>
        <svg width="18" height="12" viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1" fill="currentColor" /><rect x="5" y="5.5" width="3" height="6.5" rx="1" fill="currentColor" /><rect x="10" y="3" width="3" height="9" rx="1" fill="currentColor" /><rect x="15" y="0" width="3" height="12" rx="1" fill="currentColor" /></svg>
        <svg width="16" height="12" viewBox="0 0 16 12"><path d="M8 2.6c2.3 0 4.4.9 6 2.4l1.2-1.3A10.2 10.2 0 0 0 8 .8C5.2.8 2.7 1.9.8 3.7L2 5c1.6-1.5 3.7-2.4 6-2.4zm0 3.6c1.3 0 2.5.5 3.4 1.3l1.2-1.3A6.7 6.7 0 0 0 8 4.4c-1.8 0-3.4.7-4.6 1.8l1.2 1.3C5.5 6.7 6.7 6.2 8 6.2zm0 3.4a1.6 1.6 0 1 0 0 0z" fill="currentColor" /><circle cx="8" cy="10" r="1.7" fill="currentColor" /></svg>
        <svg width="27" height="13" viewBox="0 0 27 13"><rect x=".5" y=".5" width="23" height="12" rx="3.6" fill="none" stroke="currentColor" opacity=".38" /><rect x="2.2" y="2.2" width="19.6" height="8.6" rx="2.2" fill="currentColor" /><path d="M25 4.4v4.2c.8-.3 1.4-1.1 1.4-2.1s-.6-1.8-1.4-2.1z" fill="currentColor" opacity=".45" /></svg>
      </span>
    </div>
  );
}

/** 一台"手机屏幕"里跑一个小程序。frame = 画状态栏/灵动岛/底部横条；full = 真手机全屏打开 */
export function MiniHost({ app, start, preview = false, onClose, full = false, frame = true }) {
  const [tone, setTone] = useState('dark');
  const ctx = useMemo(() => ({ setTone }), []);
  const App = MINIS[app].comp;
  return (
    <DeviceCtx.Provider value={ctx}>
      <div className={'mp-host' + (full ? ' full' : '')}>
        <App onClose={onClose} preview={preview} start={start} />
        {frame && (
          <>
            <StatusBar tone={tone} />
            <span className="dv-island" aria-hidden="true" />
            <span className="dv-homebar" aria-hidden="true" />
          </>
        )}
      </div>
    </DeviceCtx.Provider>
  );
}

/** 首页里的缩略预览：390×844 渲染后整体缩小；换店时交叉淡化 */
export function MiniThumb({ app, size, lazy = false }) {
  const ref = useRef(null);
  const [show, setShow] = useState(!lazy);
  useEffect(() => {
    if (show || !ref.current) return undefined;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShow(true); io.disconnect(); } }, { rootMargin: '200px' });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [show]);
  return (
    <div ref={ref} className={'phone' + (size === 'sm' ? ' sm' : '')} aria-hidden="true">
      <div className="screen live">
        <AnimatePresence initial={false}>
          {show && (
            <motion.div key={app} className="thumb-stack" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6, ease: EASE }}>
              <div className="mp-thumb" inert>
                <MiniHost app={app} preview />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
