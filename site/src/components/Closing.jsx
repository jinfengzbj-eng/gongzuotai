import { motion } from 'motion/react';
import { img } from '../data/media.js';
import { EASE, Reveal } from './ui.jsx';

export default function Closing() {
  return (
    <section className="closing" id="contact" aria-label="聊聊你的店">
      <div className="closing-media" aria-hidden="true">
        <motion.picture
          style={{ display: 'block', width: '100%', height: '100%' }}
          initial={{ scale: 1.12 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 7, ease: EASE }}
        >
          <source media="(max-width: 640px)" srcSet={img('mood-01', 1000)} />
          <img className="graded" src={img('flower-06', 2000)} alt="" loading="lazy" />
        </motion.picture>
        <div className="grade-layer" />
        <div className="grain" />
        <div className="closing-shade" />
      </div>
      <div className="closing-in">
        <Reveal as="h2">从一次简单沟通开始，<br /><span className="ph">做好你的</span><span className="ph">小程序与官网。</span></Reveal>
        <Reveal as="p" delay={0.1}>不用准备复杂资料，告诉我们你想实现什么，报价清晰实惠。</Reveal>
        <Reveal className="closing-row" delay={0.2}>
          <div className="closing-qr">
            {/* 联系人微信的"加好友"二维码（从微信"我的二维码"截图里裁出来的，换人时替换这张图） */}
            <img className="qr" src="/media/wechat-qr.png" alt="微信二维码：扫码添加微信" width="672" height="672" loading="lazy" />
            <small>扫码添加微信，请说明来意</small>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
