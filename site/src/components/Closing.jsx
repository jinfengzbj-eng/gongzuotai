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
          <div>
            <button type="button" className="btn btn-light" title="预约入口待接入（表单 / 企业微信 / 电话）">聊聊我的需求</button>
            <small>一对一沟通，透明无套路</small>
          </div>
          <div>
            <div className="qr">[微信二维码]</div>
            <small>扫码加微信，沟通更直接</small>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
