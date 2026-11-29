import { useEffect, useState } from 'react';
import Nav from './components/Nav.jsx';
import Hero from './components/Hero.jsx';
import Gallery from './components/Gallery.jsx';
import Features from './components/Features.jsx';
import Admins from './components/Admins.jsx';
import Care from './components/Care.jsx';
import Steps from './components/Steps.jsx';
import Closing from './components/Closing.jsx';
import Ambient, { AmbientProvider } from './components/Ambient.jsx';
import Marquee from './components/Marquee.jsx';
import Switcher from './components/Switcher.jsx';
import { BRAND } from './data/content.js';

const VARIANTS = ['a', 'b', 'c', '0'];

function readVariant() {
  try {
    const q = new URLSearchParams(window.location.search).get('v');
    if (VARIANTS.includes(q)) return q;
    const s = window.localStorage.getItem('homeVariant');
    if (VARIANTS.includes(s)) return s;
  } catch (e) { /* 隐私模式等情况下读不到，用默认 */ }
  return 'a';
}

export default function App() {
  const [variant, setVariant] = useState(readVariant);

  useEffect(() => {
    document.documentElement.dataset.variant = variant;
    try {
      window.localStorage.setItem('homeVariant', variant);
      const u = new URL(window.location.href);
      u.searchParams.set('v', variant);
      window.history.replaceState(null, '', u);
    } catch (e) { /* 忽略 */ }
  }, [variant]);

  return (
    <AmbientProvider>
      <div className={'page v-' + variant}>
        <Ambient variant={variant} />
        <Nav />
        <Hero />
        {variant === 'b' && <Marquee words={['咖啡', '美甲', '面馆', '花店', '民宿', '书店', '烘焙', '茶饮']} />}
        <main>
          <Gallery />
          <Features />
          {variant === 'b' && <Marquee reverse words={['点单', '预约', '储值', '会员', '官网', '备案', '上新', '维护']} />}
          <Admins />
          <Care />
          <Steps />
          <Closing />
        </main>
        <footer className="footer">
          <div className="footer-in">
            <span>{BRAND} · 给小店做小程序和官网</span>
            <span>页面中的店铺均为演示，图片视频来自 Pexels / Unsplash / Pixabay / Mixkit</span>
            <span>[ICP 备案号]</span>
          </div>
        </footer>
        <Switcher value={variant} onChange={setVariant} />
      </div>
    </AmbientProvider>
  );
}
