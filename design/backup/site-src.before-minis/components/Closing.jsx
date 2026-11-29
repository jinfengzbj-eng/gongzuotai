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
        <Reveal as="h2">把你的店，<br /><span className="ph">交给我们</span><span className="ph">做得好看一点。</span></Reveal>
        <Reveal as="p" delay={0.1}>先聊聊你的店，我们给你一份方案和手机上能点的预览。[收费方式待定]</Reveal>
        <Reveal className="closing-row" delay={0.2}>
          <div>
            <button type="button" className="btn btn-light" title="预约入口待接入（表单 / 企业微信 / 电话）">预约聊一聊</button>
            <small>[预约入口待接入]</small>
          </div>
          <div>
            <div className="qr">[微信二维码]</div>
            <small>扫码加微信，发语音也行</small>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
