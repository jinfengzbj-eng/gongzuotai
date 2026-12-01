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
            <a href="#cases">定制案例</a>
            <a href="#features">功能介绍</a>
            <a href="#admin">管理后台</a>
            <a href="#care">代办服务</a>
            <a href="#steps">合作流程</a>
          </nav>
          <a className="btn nav-cta" href="#contact">免费获取方案</a>
        </div>
      </header>
      <a className={'mobile-cta' + (showCta ? ' show' : '')} href="#contact">免费获取方案</a>
    </>
  );
}
