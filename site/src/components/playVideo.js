// 手机上让静音视频自动播放：
// - iPhone（Safari 和各家内置浏览器）不调用 play() 就不会下载视频，所以要先 play()，等真正开始播了再显示；
// - 微信内置浏览器默认不许自动播放，在 WeixinJSBridge 的回调里调用 play() 才放行；
// - 省电模式等情况下仍会被拦，这时用户第一次点屏幕再播（见 Hero 里的 kick）。

import { useEffect, useState } from 'react';

export const IN_WECHAT = typeof navigator !== 'undefined' && /MicroMessenger/i.test(navigator.userAgent);

// 手机、平板（显示电脑版的那种，见 index.html）
const ON_TOUCH = typeof document !== 'undefined' && document.documentElement.classList.contains('pc-on-touch');

// 手机上视频整段下载一次、放进内存（blob），循环和切换都从内存播。
// 原因：iPhone 播网络视频不走缓存，循环一遍、切一次行业就重新下一遍，页面开着每分钟能跑掉十几 MB 流量（按流量计费）。
// 电脑上浏览器会缓存，照常边下边播。下载失败就退回网络地址。
const blobs = new Map(); // 网络地址 → blob 地址（字符串）或下载中的 Promise

export function videoSrc(url) {
  if (!url || !ON_TOUCH || typeof fetch === 'undefined' || !window.URL || !URL.createObjectURL) return url;
  const hit = blobs.get(url);
  if (hit) return hit;
  const p = fetch(url)
    .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.blob(); })
    .then((b) => { const u = URL.createObjectURL(b); blobs.set(url, u); return u; })
    .catch(() => { blobs.set(url, url); return url; });
  blobs.set(url, p);
  return p;
}

/** React 里用：返回能直接给 <video src> 的地址；手机上下载完之前是 undefined（先显示 poster） */
export function useVideoSrc(url) {
  const peek = () => { const h = url ? (ON_TOUCH ? blobs.get(url) : url) : undefined; return typeof h === 'string' ? h : undefined; };
  const [src, setSrc] = useState(peek);
  useEffect(() => {
    const s = videoSrc(url);
    if (typeof s !== 'object' || !s) { setSrc(s || undefined); return undefined; }
    let live = true;
    setSrc(undefined);
    s.then((u) => { if (live) setSrc(u); });
    return () => { live = false; };
  }, [url]);
  return src;
}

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
