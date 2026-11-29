import { motion } from 'motion/react';

export const EASE = [0.22, 1, 0.36, 1];

/** 进场：上浮 24px + 淡入，600ms；同组用 delay 依次 70ms */
export function Reveal({ as = 'div', delay = 0, y = 24, className, children, ...rest }) {
  const M = motion[as];
  return (
    <M
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -60px 0px' }}
      transition={{ duration: 0.6, ease: EASE, delay }}
      {...rest}
    >
      {children}
    </M>
  );
}

/** 小程序演示位（占位，后续替换为真实设计） */
export function Phone({ skin, shop, tag, line, rows = [], size, swapKey }) {
  return (
    <div className={'phone' + (size === 'sm' ? ' sm' : '')} aria-hidden="true">
      <div className="screen" style={{ background: skin.bg, color: skin.ink }}>
        <div className="ps-bar">
          <span key={'s' + swapKey} className="swap-text">{shop}</span>
          <i />
        </div>
        <div className="ps-hero" style={{ background: skin.head }}>
          <small key={'t' + swapKey} className="swap-text">{tag}</small>
          <b key={'l' + swapKey} className="swap-text">{line}</b>
        </div>
        <div className="ps-rows">
          {(rows.length ? rows : ['', '', '']).map((r, i) => (
            <div key={i + '-' + swapKey} className="swap-text" style={{ animationDelay: i * 70 + 'ms' }}>{r}</div>
          ))}
        </div>
        <div className="ps-btn" style={{ background: skin.btn }} />
      </div>
    </div>
  );
}

/** 官网演示位（占位） */
export function Browser({ skin, shop, line }) {
  return (
    <div className="browser" aria-hidden="true">
      <div className="browser-bar"><i /><i /><i /></div>
      <div className="browser-hero" style={{ background: skin.head }}>
        <small>{shop}</small>
        <b>{line}</b>
      </div>
      <div className="browser-tiles">
        <i style={{ background: skin.bg }} /><i style={{ background: skin.bg }} /><i style={{ background: skin.bg }} />
      </div>
    </div>
  );
}

export function Arrow({ dir = 'right' }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {dir === 'right' ? <><path d="M5 12h14" /><path d="M13 6l6 6-6 6" /></> : <><path d="M19 12H5" /><path d="M11 6l-6 6 6 6" /></>}
    </svg>
  );
}
