import Nav from './components/Nav.jsx';
import Hero from './components/Hero.jsx';
import Gallery from './components/Gallery.jsx';
import Features from './components/Features.jsx';
import Admins from './components/Admins.jsx';
import Care from './components/Care.jsx';
import Steps from './components/Steps.jsx';
import Closing from './components/Closing.jsx';
import Ambient, { AmbientProvider } from './components/Ambient.jsx';
import { BRAND } from './data/content.js';
import { MiniProvider } from './minis/Viewer.jsx';

export default function App() {
  return (
    <MiniProvider>
    <AmbientProvider>
      <div className="page">
        <Ambient />
        <Nav />
        <Hero />
        <main>
          <Gallery />
          <Features />
          <Admins />
          <Care />
          <Steps />
          <Closing />
        </main>
        <footer className="footer">
          <div className="footer-in">
            <span>{BRAND} · 小程序与品牌官网按需定制</span>
            <span>© 2026 {BRAND} · 覆盖实体门店、本地服务与企业品牌定制开发</span>
            {/* 备案号随部署的域名走，打包时用 VITE_ICP 传入（见 README「部署」） */}
            {import.meta.env.VITE_ICP
              ? <a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener noreferrer">{import.meta.env.VITE_ICP}</a>
              : <span>ICP 备案接入中</span>}
          </div>
        </footer>
      </div>
    </AmbientProvider>
    </MiniProvider>
  );
}
