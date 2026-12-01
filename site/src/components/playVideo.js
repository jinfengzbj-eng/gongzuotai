// 手机上让静音视频自动播放：
// - iPhone（Safari 和各家内置浏览器）不调用 play() 就不会下载视频，所以要先 play()，等真正开始播了再显示；
// - 微信内置浏览器默认不许自动播放，在 WeixinJSBridge 的回调里调用 play() 才放行；
// - 省电模式等情况下仍会被拦，这时用户第一次点屏幕再播（见 Hero 里的 kick）。

export const IN_WECHAT = typeof navigator !== 'undefined' && /MicroMessenger/i.test(navigator.userAgent);

export function prepVideo(v) {
  v.muted = true;
  v.defaultMuted = true;
  v.playsInline = true;
  v.setAttribute('playsinline', '');
  v.setAttribute('webkit-playsinline', 'true');
}

export function playVideo(v) {
  if (!v) return;
  prepVideo(v);
  const run = () => {
    try {
      const p = v.play();
      if (p && p.catch) p.catch(() => {});
    } catch (e) { /* 被拦就算了，等用户点一下 */ }
  };
  run();
  const bridge = typeof window !== 'undefined' ? window.WeixinJSBridge : null;
  if (IN_WECHAT && bridge && bridge.invoke) bridge.invoke('getNetworkType', {}, run);
}

/** 微信的 JSBridge 就绪后执行一次（页面刚打开时它往往还没准备好） */
export function onWechatReady(fn) {
  if (!IN_WECHAT || typeof document === 'undefined') return () => {};
  if (window.WeixinJSBridge) { fn(); return () => {}; }
  document.addEventListener('WeixinJSBridgeReady', fn, false);
  return () => document.removeEventListener('WeixinJSBridgeReady', fn, false);
}
