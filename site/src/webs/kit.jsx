import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { img } from '../data/media.js';
import { DeviceCtx } from '../minis/kit.jsx';
import { playVideo, useVideoSrc } from '../components/playVideo.js';

/**
 * 演示官网的通用部件：站内翻页、滚动容器、宽窄判断、滚动进场、提示条。
 * 官网跑在一个可滚动的盒子里（弹窗里的浏览器窗口 / 手机 / 首页缩略图），
 * 所以宽窄看盒子本身的宽度，不看浏览器窗口。
 */

export const EASE = [0.22, 1, 0.36, 1];
export const pic = (id, w = 1200) => img(id, w);
export const yuan = (n) => '¥' + n;

const SiteCtx = createContext({ scrollRef: { current: null }, wide: false, preview: false });
export const useSite = () => useContext(SiteCtx);

/** 站内翻页（带"返回"） */
export function useRouter(first) {
  const seq = useRef(1);
  const [stack, setStack] = useState([{ ...first, _k: 0 }]);
  const go = useCallback((page, params = {}) => setStack((s) => [...s, { page, ...params, _k: seq.current++ }]), []);
  const back = useCallback(() => setStack((s) => (s.length > 1 ? s.slice(0, -1) : s)), []);
  const home = useCallback(() => setStack([{ page: 'home', _k: seq.current++ }]), []);
  return { top: stack[stack.length - 1], depth: stack.length, go, back, home };
}

/** 官网外壳：可滚动容器 + 宽窄判断（≥ 760 算电脑版） */
export function Site({ className = '', preview = false, children }) {
  const rootRef = useRef(null);
  const scrollRef = useRef(null);
  const [wide, setWide] = useState(false);
  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return undefined;
    // 宽 ≥ 760 用电脑版布局；高度写进 --site-h，首屏按"这个窗口"的高度算，而不是浏览器的
    const f = () => { setWide(el.clientWidth >= 760); el.style.setProperty('--site-h', el.clientHeight + 'px'); el.style.setProperty('--site-w', el.clientWidth + 'px'); };
    f();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(f);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <SiteCtx.Provider value={{ scrollRef, wide, preview }}>
      <div ref={rootRef} className={'ws ' + className + (wide ? ' is-wide' : ' is-narrow') + (preview ? ' is-preview' : '')}>
        <div ref={scrollRef} className="ws-scroll">{children}</div>
      </div>
    </SiteCtx.Provider>
  );
}

/** 换页：旧页淡出 → 回到顶部 → 新页淡入 */
export function Pages({ router, render }) {
  const { scrollRef } = useSite();
  return (
    <AnimatePresence mode="wait" initial={false} onExitComplete={() => { if (scrollRef.current) scrollRef.current.scrollTop = 0; }}>
      <motion.div key={router.top._k} className="ws-page" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.38, ease: EASE }}>
        {render(router.top)}
      </motion.div>
    </AnimatePresence>
  );
}

/** 滚到才出现（相对官网自己的滚动容器） */
export function In({ as = 'div', delay = 0, y = 24, className, children, ...rest }) {
  const { scrollRef, preview } = useSite();
  const M = motion[as];
  if (preview) return <M className={className} {...rest}>{children}</M>;
  return (
    <M className={className} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ root: scrollRef, once: true, amount: 0.12 }}
      transition={{ duration: 0.75, ease: EASE, delay }} {...rest}>
      {children}
    </M>
  );
}

/** 滚动距离（用来切换透明/实色导航） */
export function useScrolled(px = 40) {
  const { scrollRef } = useSite();
  const [on, setOn] = useState(false);
  useEffect(() => {
    const sc = scrollRef.current;
    if (!sc) return undefined;
    const f = () => setOn(sc.scrollTop > px);
    f();
    sc.addEventListener('scroll', f, { passive: true });
    return () => sc.removeEventListener('scroll', f);
  }, [scrollRef, px]);
  return on;
}

/** 告诉外面的手机外壳：状态栏用深色还是浅色字 */
export function useStatusTone(tone) {
  const dev = useContext(DeviceCtx);
  useEffect(() => { if (dev) dev.setTone(tone); }, [dev, tone]);
}

export function useToast() {
  const [msg, setMsg] = useState(null);
  const t = useRef(null);
  const show = useCallback((m) => { setMsg(m); clearTimeout(t.current); t.current = setTimeout(() => setMsg(null), 2000); }, []);
  useEffect(() => () => clearTimeout(t.current), []);
  const node = (
    <AnimatePresence>
      {msg && (
        <motion.div className="ws-toast" role="status" initial={{ opacity: 0, y: 12, x: '-50%' }} animate={{ opacity: 1, y: 0, x: '-50%' }} exit={{ opacity: 0, y: -6, x: '-50%' }} transition={{ duration: 0.28, ease: EASE }}>
          {msg}
        </motion.div>
      )}
    </AnimatePresence>
  );
  return [node, show];
}

/** 背景视频：预览缩略图里只放封面图 */
export function BgVideo({ src, poster, className = '' }) {
  const { preview } = useSite();
  const ref = useRef(null);
  // 手机上整段下载一次、从内存循环播放，避免反复下载（见 components/playVideo.js）
  const play = useVideoSrc(preview ? undefined : src);
  useEffect(() => {
    // 微信里要借 JSBridge 才能自动播放
    if (play) playVideo(ref.current);
  }, [play]);
  if (preview || !src) return <img className={className} src={poster} alt="" />;
  return <video ref={ref} className={className} src={play} poster={poster} muted playsInline loop autoPlay preload="metadata" webkit-playsinline="true" x5-playsinline="true" />;
}

export function Arrow({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14" /><path d="M13 6l6 6-6 6" />
    </svg>
  );
}

export function Check({ color = 'currentColor', size = 64 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <motion.circle cx="32" cy="32" r="29" fill="none" stroke={color} strokeWidth="2.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, ease: EASE }} />
      <motion.path d="M20 33l8 8 16-17" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.45, ease: EASE, delay: 0.45 }} />
    </svg>
  );
}
