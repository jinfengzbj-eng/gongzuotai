import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { HERO_SETS } from '../data/content.js';
import { MEDIA, img } from '../data/media.js';
import { EASE } from './ui.jsx';
import { MiniThumb } from '../minis/Device.jsx';
import { useMini } from '../minis/Viewer.jsx';
import { playVideo, onWechatReady, videoSrc } from './playVideo.js';

const DUR = 6500;
const PORTRAIT_Q = '(max-aspect-ratio: 1/1)';
// 手机、平板上显示的是电脑版（见 index.html），首屏也按电脑的横版视频和封面来
const PC_TOUCH = typeof document !== 'undefined' && document.documentElement.classList.contains('pc-on-touch');

/** 左右滑动：手指横向划过 50px 以上算一次（只认触摸，不影响鼠标和上下滚动） */
export function useSwipe(onLeft, onRight) {
  const start = useRef(null);
  return {
    onTouchStart: (e) => { const t = e.touches[0]; start.current = { x: t.clientX, y: t.clientY }; },
    onTouchEnd: (e) => {
      const s = start.current; start.current = null;
      if (!s || !e.changedTouches[0]) return;
      const dx = e.changedTouches[0].clientX - s.x;
      const dy = e.changedTouches[0].clientY - s.y;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) (dx < 0 ? onLeft : onRight)();
    },
  };
}

export default function Hero() {
  const reduce = useReducedMotion();
  const mini = useMini();
  const heroRef = useRef(null);
  const vids = [useRef(null), useRef(null)];
  const slotRef = useRef(0); // 当前正在显示的是哪一个 video 元素
  const wantRef = useRef(null); // 当前应该在播的 video 元素（这一格没视频时为 null）
  const inViewRef = useRef(true);
  const firstRef = useRef(true);
  const [on, setOn] = useState(-1); // -1 = 视频还没就绪，先显示封面图
  const [idx, setIdx] = useState(0);
  const [inView, setInView] = useState(true);
  const [portrait, setPortrait] = useState(() => (typeof window !== 'undefined' && !PC_TOUCH ? window.matchMedia(PORTRAIT_Q).matches : false));

  const set = HERO_SETS[idx];
  const swipe = useSwipe(() => setIdx((i) => (i + 1) % HERO_SETS.length), () => setIdx((i) => (i - 1 + HERO_SETS.length) % HERO_SETS.length));

  // 横竖屏切换时换视频源
  useEffect(() => {
    if (PC_TOUCH) return undefined;
    const mq = window.matchMedia(PORTRAIT_Q);
    const f = () => setPortrait(mq.matches);
    mq.addEventListener ? mq.addEventListener('change', f) : mq.addListener(f);
    return () => (mq.removeEventListener ? mq.removeEventListener('change', f) : mq.removeListener(f));
  }, []);

  // 首屏不在视野内时暂停（省电、省流量）
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.2 });
    if (heroRef.current) io.observe(heroRef.current);
    return () => io.disconnect();
  }, []);

  // 预加载下一段：iPhone 只 load() 不会真的下载，所以悄悄播一下、开始播了就停（缓冲会留着）。
  // 手机上 videoSrc 会先把整段下载到内存，之后循环、切换都不再走网络
  const warm = (el, url) => {
    if (!el || !url || el.dataset.src === url) return;
    const put = (src) => {
      if (wantRef.current === el || el.dataset.src === url) return; // 已经被主流程接手了
      el.dataset.src = url; el.src = src;
      el.addEventListener('playing', () => { if (wantRef.current !== el) el.pause(); }, { once: true });
      playVideo(el);
    };
    const s = videoSrc(url);
    if (typeof s === 'string') put(s); else s.then(put);
  };

  // 加载并交叉淡化到当前行业的视频：
  // 下一段已缓冲好 → 直接交叉淡化；还没好 → 先淡出旧视频露出新封面，视频真正开始播了再淡入
  useEffect(() => {
    const urlOf = (s) => { const id = portrait ? s.port : s.land; return id ? MEDIA[id]?.url : undefined; };
    const url = urlOf(HERO_SETS[idx]);
    const nextUrl = urlOf(HERO_SETS[(idx + 1) % HERO_SETS.length]);
    const target = firstRef.current ? 0 : 1 - slotRef.current;
    const v = vids[target].current;
    const other = vids[1 - target].current;
    if (!v) return undefined;
    if (!url) {
      // 这一格没有视频：淡出当前视频，只留封面静图慢推
      wantRef.current = null;
      setOn(-1);
      const cur = vids[slotRef.current].current;
      const spare = vids[1 - slotRef.current].current;
      const t = setTimeout(() => {
        if (cur) cur.pause();
        // 静图期间把下一段视频预加载到空闲的那个 video 里
        warm(spare, nextUrl);
      }, 1000);
      return () => clearTimeout(t);
    }
    let cancelled = false;
    let preloadTimer;
    wantRef.current = v;
    const go = () => {
      if (cancelled) return;
      slotRef.current = target;
      setOn(target);
      firstRef.current = false;
      // 旧视频淡出后暂停，并把下一段预加载进去
      preloadTimer = setTimeout(() => {
        if (!other || cancelled) return;
        other.pause();
        warm(other, nextUrl);
      }, 1000);
    };
    // 先 play() 再等它真的播起来：被浏览器拦下时封面图留着，不会露出一帧定格画面
    const ready = (src) => {
      if (cancelled) return;
      if (src && v.dataset.src !== url) { v.dataset.src = url; v.src = src; }
      if (inViewRef.current) playVideo(v);
      if (!v.paused && v.readyState >= 3) go();
      else {
        // 要从网上现下的先露出新封面；已经在内存里的（手机）马上就能播，直接交叉淡化
        if (!firstRef.current && v.readyState < 3 && !v.src.startsWith('blob:')) setOn(-1);
        v.addEventListener('playing', go, { once: true });
      }
    };
    if (v.dataset.src === url) ready(null);
    else {
      const s = videoSrc(url);
      if (typeof s === 'string') ready(s);
      else { if (!firstRef.current) setOn(-1); s.then(ready); }
    }
    return () => { cancelled = true; clearTimeout(preloadTimer); v.removeEventListener('playing', go); };
  }, [idx, portrait]);

  // 轮播计时
  useEffect(() => {
    if (reduce || !inView || mini.isOpen) return undefined;
    const t = setTimeout(() => setIdx((i) => (i + 1) % HERO_SETS.length), DUR);
    return () => clearTimeout(t);
  }, [idx, inView, reduce, mini.isOpen]);

  // 不在视野内暂停视频，回到视野内接着播
  useEffect(() => {
    inViewRef.current = inView;
    const v = wantRef.current;
    if (!v) return;
    if (inView) playVideo(v); else v.pause();
  }, [inView, on]);

  // 还是被拦下时（省电模式、部分内置浏览器）：用户点一下屏幕就播。
  // 只认 touchend / click（iPhone 不把 touchstart 当成"用户操作"），一直挂着，播起来之后就什么都不做
  useEffect(() => {
    const kick = () => {
      const v = wantRef.current;
      if (!v || !inViewRef.current || !v.paused) return;
      playVideo(v);
    };
    window.addEventListener('touchend', kick, { passive: true });
    window.addEventListener('click', kick);
    // 微信：JSBridge 就绪时再试一次
    const offWx = onWechatReady(() => { if (wantRef.current && inViewRef.current) playVideo(wantRef.current); });
    return () => { window.removeEventListener('touchend', kick); window.removeEventListener('click', kick); offWx(); };
  }, []);

  const poster = img(portrait ? set.posterPort : set.posterLand, portrait ? 1000 : 1800);
  const lineIn = (i) => ({
    initial: { y: '105%' },
    animate: { y: 0 },
    transition: { duration: 0.9, ease: EASE, delay: 0.15 + i * 0.12 },
  });

  return (
    <section className={'hero' + (inView ? '' : ' paused')} id="top" ref={heroRef} aria-label="首屏" {...swipe}>
      <div className="hero-media" aria-hidden="true">
        <AnimatePresence initial={false}>
          <motion.img
            key={poster}
            className="hero-poster"
            src={poster}
            alt=""
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: EASE }}
          />
        </AnimatePresence>
        {vids.map((r, i) => (
          <video key={i} ref={r} className={'hv' + (on === i ? ' on' : '')} muted playsInline loop preload="auto" autoPlay
            webkit-playsinline="true" x5-playsinline="true" />
        ))}
        <div className="grade-layer" />
        <div className="grain" />
        <div className="hero-shade" />
      </div>

      <div className="hero-in">
        <div className="hero-copy">
          <motion.span className="eyebrow" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }}>
            实体门店 · 本地服务 · 企业品牌通用
          </motion.span>
          <h1 className="display">
            <span className="line"><motion.span {...lineIn(0)}>不限行业，按需定制，</motion.span></span>
            <span className="line"><motion.span {...lineIn(1)}>做专属于你的小程序与官网。</motion.span></span>
          </h1>
          <motion.p className="lede" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE, delay: 0.45 }}>
            线上下单、到店预约、品牌展示与日常管理后台，全按你的经营方式单独设计；微信认证、审核、备案一站式代办。
          </motion.p>
          <motion.div className="ctas" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE, delay: 0.58 }}>
            <a className="btn btn-light" href="#cases">浏览行业样板</a>
            <a className="btn btn-ghost" href="#contact">聊聊我的需求</a>
          </motion.div>
          <motion.button type="button" className="hero-try" onClick={(e) => mini.open(set.key, e.currentTarget)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: 0.7 }}>
            在线试玩样板 · {set.shop}
            <span className="ph-ic"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="M13 6l6 6-6 6" /></svg></span>
          </motion.button>
        </div>

        <motion.div className="hero-phone" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EASE, delay: 0.35 }}>
          <div className="hero-phone-btn">
            <button type="button" className="hero-hit" onClick={(e) => mini.open(set.key, e.currentTarget.parentElement.querySelector('.phone'))} aria-label={'打开' + set.shop + '的演示小程序'} />
            <MiniThumb app={set.key} lazy />
            <span className="open-pill">在线试玩样板 · {set.shop}<i><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="M13 6l6 6-6 6" /></svg></i></span>
          </div>
        </motion.div>
      </div>

      <div className="hero-rail" role="tablist" aria-label="行业" style={{ '--dur': DUR + 'ms' }}>
        {HERO_SETS.map((s, i) => (
          <button key={s.key} type="button" role="tab" className="rail-item" aria-selected={i === idx} onClick={() => setIdx(i)}>
            <span>{s.label}</span>
            <span className="rail-bar"><i key={i === idx ? 'a' + idx : 'b'} /></span>
          </button>
        ))}
        {/* 尾项：不在上面四类的行业，直接去联系区 */}
        <a className="rail-item rail-more" href="#contact">
          <span>更多行业定制 →</span>
          <span className="rail-bar" />
        </a>
      </div>
    </section>
  );
}
