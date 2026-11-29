import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { img } from '../data/media.js';

/**
 * 演示小程序的通用部件。每家店的界面各自设计，这里只放"微信小程序本身就有"的东西：
 * 导航栏和右上角胶囊、页面左右切换、底部弹层、提示条、数量加减。
 */

export const EASE = [0.22, 1, 0.36, 1];
export const pic = (id, w = 800) => img(id, w);
export const yuan = (n) => '¥' + (Number.isInteger(n) ? n : n.toFixed(1));

/* ---------- 页面栈：push 从右滑入，pop 向右滑出（微信的习惯） ---------- */
export function useStack(first) {
  const seq = useRef(1);
  const [state, setState] = useState({ stack: [{ ...first, _k: 0 }], dir: 1 });
  const push = useCallback((s) => setState((st) => ({ dir: 1, stack: [...st.stack, { ...s, _k: seq.current++ }] })), []);
  const pop = useCallback(() => setState((st) => (st.stack.length > 1 ? { dir: -1, stack: st.stack.slice(0, -1) } : st)), []);
  const replace = useCallback((s) => setState((st) => ({ dir: 1, stack: [...st.stack.slice(0, -1), { ...s, _k: seq.current++ }] })), []);
  /** 切底部标签：不滑动，淡入 */
  const tab = useCallback((s) => setState(() => ({ dir: 0, stack: [{ ...s, _k: seq.current++ }] })), []);
  const top = state.stack[state.stack.length - 1];
  return { top, depth: state.stack.length, dir: state.dir, push, pop, replace, tab };
}

const slide = {
  enter: (d) => (d === 0 ? { x: 0, opacity: 0, zIndex: 2 } : { x: d > 0 ? '100%' : '-24%', opacity: d > 0 ? 1 : 0.7, zIndex: d > 0 ? 2 : 1 }),
  center: { x: 0, opacity: 1, zIndex: 2 },
  exit: (d) => (d === 0 ? { opacity: 0, zIndex: 1 } : { x: d > 0 ? '-24%' : '100%', opacity: d > 0 ? 0.7 : 1, zIndex: d > 0 ? 1 : 3 }),
};

export function StackView({ nav, render, className = '' }) {
  return (
    <div className={'mp-stack ' + className}>
      <AnimatePresence initial={false} custom={nav.dir}>
        <motion.div
          key={nav.top._k}
          className="mp-screen"
          custom={nav.dir}
          variants={slide}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: nav.dir === 0 ? 0.25 : 0.42, ease: EASE }}
        >
          {render(nav.top)}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* ---------- 设备上下文：让外壳的状态栏跟着导航栏换颜色 ---------- */
export const DeviceCtx = createContext(null);

/* ---------- 微信导航栏 + 胶囊 ---------- */
export function NavBar({ title, onBack, onClose, tone = 'dark', clear = false, style }) {
  const ref = useRef(null);
  const dev = useContext(DeviceCtx);
  const [stuck, setStuck] = useState(false);
  // 透明导航栏：往下滚过头图后变成实色，固定在顶部（.mp-screen 带 transform，fixed 相对它定位）
  useEffect(() => {
    if (!clear) return undefined;
    const sc = ref.current && ref.current.closest('.mp-page');
    if (!sc) return undefined;
    const f = () => setStuck(sc.scrollTop > 150);
    sc.addEventListener('scroll', f, { passive: true });
    return () => sc.removeEventListener('scroll', f);
  }, [clear]);
  const eff = clear && stuck ? 'dark' : tone;
  useEffect(() => { if (dev) dev.setTone(eff); }, [dev, eff]);
  return (
    <div ref={ref} className={'mp-nav ' + eff + (clear ? ' clear' : '') + (stuck ? ' stuck' : '')} style={style}>
      <div className="mp-nav-side">
        {onBack && (
          <button type="button" className="mp-back" onClick={onBack} aria-label="返回">
            <svg width="11" height="19" viewBox="0 0 11 19" aria-hidden="true"><path d="M9.5 1.5 2 9.5l7.5 8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        )}
      </div>
      <div className="mp-nav-title">{title}</div>
      <div className="mp-capsule">
        <span aria-hidden="true" className="mp-cap-more"><i /><i /><i /></span>
        <span className="mp-cap-sep" aria-hidden="true" />
        <button type="button" className="mp-cap-close" onClick={onClose} aria-label="关闭预览">
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="9" r="7.2" fill="none" stroke="currentColor" strokeWidth="1.6" /><circle cx="9" cy="9" r="2.6" fill="currentColor" /></svg>
        </button>
      </div>
    </div>
  );
}

/* ---------- 底部弹层 ---------- */
export function Sheet({ open, onClose, children, className = '', label = '选择' }) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div key="mask" className="mp-mask" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} />
          <motion.div
            key="sheet"
            className={'mp-sheet ' + className}
            role="dialog"
            aria-label={label}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 34, stiffness: 340, mass: 0.9 }}
          >
            <span className="mp-grab" aria-hidden="true" />
            <button type="button" className="mp-sheet-x" onClick={onClose} aria-label="关闭">
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 2l10 10M12 2 2 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
            </button>
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

/* ---------- 提示条 ---------- */
export function useToast() {
  const [msg, setMsg] = useState(null);
  const t = useRef(null);
  const show = useCallback((m) => { setMsg(m); clearTimeout(t.current); t.current = setTimeout(() => setMsg(null), 1800); }, []);
  useEffect(() => () => clearTimeout(t.current), []);
  const node = (
    <AnimatePresence>
      {msg && (
        <motion.div className="mp-toast" role="status" initial={{ opacity: 0, y: 10, x: '-50%' }} animate={{ opacity: 1, y: 0, x: '-50%' }} exit={{ opacity: 0, y: -6, x: '-50%' }} transition={{ duration: 0.25, ease: EASE }}>
          {msg}
        </motion.div>
      )}
    </AnimatePresence>
  );
  return [node, show];
}

/* ---------- 选项组 ---------- */
export function Choice({ label, options, value, onChange, multi = false, className = '' }) {
  const isOn = (v) => (multi ? value.includes(v) : value === v);
  const pick = (v) => {
    if (!multi) return onChange(v);
    onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
  };
  return (
    <div className={'mp-choice ' + className}>
      <span className="mp-choice-label">{label}</span>
      <div className="mp-choice-opts" role="group" aria-label={label}>
        {options.map((o) => {
          const v = typeof o === 'string' ? o : o.v;
          const extra = typeof o === 'string' ? null : o.extra;
          return (
            <button key={v} type="button" aria-pressed={isOn(v)} className={'mp-opt' + (isOn(v) ? ' on' : '')} onClick={() => pick(v)}>
              {v}{extra ? <em>{extra}</em> : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Stepper({ value, onChange, min = 0 }) {
  return (
    <div className="mp-stepper" role="group" aria-label="数量">
      <button type="button" onClick={() => onChange(Math.max(min, value - 1))} aria-label="减一" disabled={value <= min}>−</button>
      <motion.span key={value} initial={{ y: -6, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.2 }}>{value}</motion.span>
      <button type="button" onClick={() => onChange(value + 1)} aria-label="加一">+</button>
    </div>
  );
}

/** 数字跳动（购物车角标、金额） */
export function Bump({ children, k }) {
  return (
    <motion.span key={k} style={{ display: 'inline-block' }} initial={{ scale: 1.35 }} animate={{ scale: 1 }} transition={{ type: 'spring', damping: 12, stiffness: 400 }}>
      {children}
    </motion.span>
  );
}

/** 成功打勾 */
export function CheckMark({ color = 'currentColor', size = 64 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <motion.circle cx="32" cy="32" r="29" fill="none" stroke={color} strokeWidth="3" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, ease: EASE }} />
      <motion.path d="M20 33l8 8 16-17" fill="none" stroke={color} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.45, ease: EASE, delay: 0.45 }} />
    </svg>
  );
}

/** 列表项依次进场 */
export const listIn = (i, base = 0.05) => ({
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.45, ease: EASE, delay: base + i * 0.05 },
});

/** 小图标（线性） */
export function Icon({ name, size = 22 }) {
  const p = {
    home: <><path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z" /></>,
    cup: <><path d="M5 8h12v5a6 6 0 0 1-12 0z" /><path d="M17 9h1.5a2.5 2.5 0 0 1 0 5H17" /><path d="M8 3c0 1 1 1 1 2M12 3c0 1 1 1 1 2" /></>,
    bag: <><path d="M5 8h14l-1 12H6z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></>,
    card: <><rect x="3" y="6" width="18" height="13" rx="2.5" /><path d="M3 10.5h18M7 15h4" /></>,
    user: <><circle cx="12" cy="8" r="3.6" /><path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5" /></>,
    qr: <><rect x="4" y="4" width="6" height="6" rx="1" /><rect x="14" y="4" width="6" height="6" rx="1" /><rect x="4" y="14" width="6" height="6" rx="1" /><path d="M14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2" /></>,
    bean: <><ellipse cx="12" cy="12" rx="6" ry="8" transform="rotate(30 12 12)" /><path d="M9 6c3 3 3 9 6 12" /></>,
    clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>,
    pin: <><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.3" /></>,
    bell: <><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z" /><path d="M10 20.5a2 2 0 0 0 4 0" /></>,
    gift: <><rect x="4" y="9" width="16" height="11" rx="1.5" /><path d="M3 9h18M12 9v11M12 9c-1.5-3-5-3.5-5-1.2C7 9 12 9 12 9zM12 9c1.5-3 5-3.5 5-1.2C17 9 12 9 12 9z" /></>,
    star: <><path d="m12 4 2.3 4.8 5.2.7-3.8 3.6.9 5.2L12 15.8l-4.6 2.5.9-5.2-3.8-3.6 5.2-.7z" /></>,
    chev: <><path d="m9 6 6 6-6 6" /></>,
    phone: <><rect x="7" y="3" width="10" height="18" rx="2.5" /><path d="M11 18h2" /></>,
  }[name];
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{p}</svg>
  );
}
