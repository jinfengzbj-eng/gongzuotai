import { useEffect, useState } from 'react';
import { BRAND } from '../data/content.js';

export default function Nav() {
  const [solid, setSolid] = useState(false);
  const [showCta, setShowCta] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      // 以首屏实际高度为准（手机上的电脑版首屏固定 800 高，不等于窗口高度）
      const h = document.getElementById('top')?.offsetHeight || window.innerHeight;
      setSolid(y > h - 80);
      setShowCta(y > h * 0.6);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <header className={'nav' + (solid ? ' solid' : '')}>
        <div className="nav-in">
          <a className="logo" href="#top">{BRAND}</a>
          <nav className="nav-links" aria-label="主导航">
            <a href="#cases">做过的店</a>
            <a href="#features">能做什么</a>
            <a href="#admin">后台</a>
            <a href="#care">我们管的事</a>
            <a href="#steps">怎么开始</a>
          </nav>
          <a className="btn nav-cta" href="#contact">聊聊我的店</a>
        </div>
      </header>
      <a className={'mobile-cta' + (showCta ? ' show' : '')} href="#contact">聊聊我的店</a>
    </>
  );
}
