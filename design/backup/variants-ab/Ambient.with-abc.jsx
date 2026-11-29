import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView } from 'motion/react';
import { MEDIA, img } from '../data/media.js';

/**
 * 背景氛围层（方案 A / C 用）
 * A 光影：一层真实拍摄的"窗边树影"视频，转灰、调淡、正片叠底，像阳光透过窗户落在页面上
 * C 暗场：当前这一屏照片的大幅模糊光晕，滚到哪屏、切到哪个标签就跟着换
 */
const Ctx = createContext({ id: 'coffee-03', set: () => {} });

export function AmbientProvider({ children }) {
  const [id, setId] = useState('coffee-03');
  return <Ctx.Provider value={{ id, set: setId }}>{children}</Ctx.Provider>;
}

/** 某一屏进入视野时，把暗场光晕换成这一屏的照片 */
export function useAmbient(ref, id) {
  const { set } = useContext(Ctx);
  const inView = useInView(ref, { amount: 0.35 });
  useEffect(() => { if (inView && id) set(id); }, [inView, id, set]);
}

function ShadowVideo() {
  const ref = useRef(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return undefined;
    v.muted = true; v.defaultMuted = true;
    const p = v.play(); if (p && p.catch) p.catch(() => {});
    const kick = () => { const q = v.play(); if (q && q.catch) q.catch(() => {}); };
    window.addEventListener('touchstart', kick, { once: true, passive: true });
    return () => window.removeEventListener('touchstart', kick);
  }, []);
  return <video ref={ref} src={MEDIA['stay-v1'].url} muted loop playsInline autoPlay preload="auto" webkit-playsinline="true" x5-playsinline="true" />;
}

export default function Ambient({ variant }) {
  const { id } = useContext(Ctx);
  if (variant === 'a') {
    return (
      <div className="ambient ambient-a" aria-hidden="true">
        <ShadowVideo />
        <div className="ambient-a-sun" />
      </div>
    );
  }
  if (variant === 'c') {
    return (
      <div className="ambient ambient-c" aria-hidden="true">
        <AnimatePresence initial={false}>
          <motion.img
            key={id}
            src={img(id, 600)}
            alt=""
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
          />
        </AnimatePresence>
        <div className="ambient-c-shade" />
      </div>
    );
  }
  return null;
}
