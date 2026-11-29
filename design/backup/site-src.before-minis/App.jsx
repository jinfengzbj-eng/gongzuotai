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

export default function App() {
  return (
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
            <span>{BRAND} · 给小店做小程序和官网</span>
            <span>页面中的店铺均为演示，图片视频来自 Pexels / Unsplash / Pixabay / Mixkit</span>
            <span>[ICP 备案号]</span>
          </div>
        </footer>
      </div>
    </AmbientProvider>
  );
}
