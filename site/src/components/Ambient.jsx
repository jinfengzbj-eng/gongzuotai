import { createContext, useContext, useEffect, useState } from 'react';
import { AnimatePresence, motion, useInView } from 'motion/react';
import { img } from '../data/media.js';

/**
 * 暗场氛围光：当前这一屏照片的大幅模糊光晕，铺在中间几屏背后。
 * 滚到哪一屏、切到哪个标签，光晕就换成那张照片的颜色。
 */
const Ctx = createContext({ id: 'coffee-03', set: () => {} });

export function AmbientProvider({ children }) {
  const [id, setId] = useState('coffee-03');
  return <Ctx.Provider value={{ id, set: setId }}>{children}</Ctx.Provider>;
}

/** 某一屏进入视野时，把光晕换成这一屏的照片 */
export function useAmbient(ref, id) {
  const { set } = useContext(Ctx);
  const inView = useInView(ref, { amount: 0.35 });
  useEffect(() => { if (inView && id) set(id); }, [inView, id, set]);
}

export default function Ambient() {
  const { id } = useContext(Ctx);
  return (
    <div className="ambient" aria-hidden="true">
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
      <div className="ambient-shade" />
    </div>
  );
}
