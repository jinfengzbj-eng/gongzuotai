(async function () {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- reveal（先于素材加载，首屏文字不等网络） ---------- */
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  const watchReveals = (root = document) => $$('.reveal:not(.in)', root).forEach((el) => io.observe(el));
  watchReveals();

  let ASSETS = [];
  try { ASSETS = await (await fetch('assets.json')).json(); } catch (e) { console.warn('assets.json 读取失败', e); }
  const byId = Object.fromEntries(ASSETS.map((a) => [a.id, a]));
  const thumb = (a, w = 800) => (a && a.type === 'image') ? a.media_url.replace(/w=\d+/, 'w=' + w) : (a ? a.media_url : '');

  /* ---------- topbar + mobile CTA ---------- */
  const topbar = $('.topbar');
  const mcta = $('.mobile-cta');
  const hero = $('#hero');
  const onScroll = () => {
    const y = window.scrollY;
    topbar.classList.toggle('solid', y > hero.offsetHeight - 72);
    mcta.classList.toggle('show', y > window.innerHeight * 0.6);
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- hero ---------- */
  const SETS = [
    { label: '咖啡 · 茶饮', shop: '山野咖啡', tag: '到店前点好', line: '前面还有 3 杯', land: 'coffee-v3', port: 'coffee-v1', bg: '#EFE7DA', head: '#2F3E2C', btn: '#C8643B', ink: '#1B1714' },
    { label: '美甲', shop: '青禾美甲', tag: '先选技师，再约时间', line: '小禾 · 明天 13:00', land: 'nail-v2', port: 'nail-v1', bg: '#FBF4F1', head: '#5B2A45', btn: '#7E9A6B', ink: '#3A1A2C' },
    { label: '面馆', shop: '阿福面馆', tag: '扫桌码点面', line: '后厨已接单 · 约 8 分钟', land: 'mood-v1', port: 'noodle-v2', bg: '#FFF8EE', head: '#B3261E', btn: '#B3261E', ink: '#2A1612' },
    { label: '花店', shop: '小满花店', tag: '今天的花', line: '18:00 前送到', land: 'flower-v3', port: 'flower-v1', bg: '#FAFCF7', head: '#3E5B32', btn: '#D96C80', ink: '#1F2A1A' }
  ];
  const DUR = 6500;
  const vids = $$('.hv');
  const rail = $('#heroRail');
  const tapHint = $('#tapHint');
  const screen = $('#phoneScreen');
  let front = 0, idx = 0, timer = null;

  rail.style.setProperty('--dur', DUR + 'ms');
  SETS.forEach((s, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'rail-item'; b.setAttribute('role', 'tab');
    b.innerHTML = '<span>' + s.label + '</span><span class="rail-bar"><i></i></span>';
    b.addEventListener('click', () => show(i));
    rail.appendChild(b);
  });

  const portrait = () => matchMedia('(max-aspect-ratio: 1/1)').matches;
  const urlFor = (s) => { const a = byId[portrait() ? s.port : s.land]; return a ? a.media_url : ''; };
  const tryPlay = (v) => {
    v.muted = true; v.defaultMuted = true;
    const p = v.play();
    if (p && p.catch) p.then(() => { tapHint.hidden = true; }).catch(() => { tapHint.hidden = false; });
  };
  tapHint.addEventListener('click', () => { tryPlay(vids[front]); });

  function setPhone(s) {
    screen.classList.remove('swap'); void screen.offsetWidth; screen.classList.add('swap');
    screen.style.background = s.bg;
    $('.ps-bar', screen).style.color = s.ink;
    $('#psHero').style.background = s.head;
    $('#psBtn').style.background = s.btn;
    $('#psShop').textContent = s.shop;
    $('#psTag').textContent = s.tag;
    $('#psLine').textContent = s.line;
  }
  function setRail(n) {
    $$('.rail-item', rail).forEach((b, i) => {
      b.classList.toggle('on', i === n);
      b.setAttribute('aria-selected', i === n ? 'true' : 'false');
      const bar = $('i', b); bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = '';
    });
  }
  function show(n, first) {
    idx = n;
    const s = SETS[n];
    const url = urlFor(s);
    const next = first ? vids[0] : vids[1 - front];
    if (next.dataset.src !== url) { next.dataset.src = url; next.src = url; }
    const go = () => {
      tryPlay(next);
      if (first) { next.classList.add('on'); front = 0; return; }
      vids[front].classList.remove('on');
      next.classList.remove('on'); void next.offsetWidth; next.classList.add('on');
      front = 1 - front;
    };
    if (next.readyState >= 3) go(); else next.addEventListener('canplay', go, { once: true });
    setRail(n); setPhone(s);
    clearTimeout(timer);
    if (!reduce) timer = setTimeout(() => show((n + 1) % SETS.length), DUR);
  }
  if (ASSETS.length) show(0, true);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { clearTimeout(timer); vids.forEach((v) => v.pause()); }
    else { tryPlay(vids[front]); timer = setTimeout(() => show((idx + 1) % SETS.length), DUR); }
  });

  /* ---------- grade pairs ---------- */
  const gradeGrid = $('#gradeGrid');
  ['coffee-02', 'noodle-05', 'flower-02'].forEach((id, i) => {
    const a = byId[id]; if (!a) return;
    const src = thumb(a, 900);
    const wrap = document.createElement('div');
    wrap.className = 'pair reveal'; wrap.style.setProperty('--d', i);
    wrap.innerHTML =
      '<figure><img src="' + src + '" alt="" loading="lazy"><figcaption>原图</figcaption></figure>' +
      '<figure class="after"><img class="graded" src="' + src + '" alt="" loading="lazy"><div class="grade-layer"></div><div class="grain"></div><figcaption>调色后</figcaption></figure>' +
      '<div class="pair-note">' + a.id + ' · ' + a.author + ' · ' + a.license + '</div>';
    gradeGrid.appendChild(wrap);
  });

  /* ---------- compose stage ---------- */
  const stageA = byId['mood-02'];
  if (stageA) $('#stageImg').src = thumb(stageA, 1800);

  /* ---------- motion demos ---------- */
  const clipA = byId['flower-03'] || byId['coffee-03'];
  if (clipA) $('#clipImg').src = thumb(clipA, 900);
  const fadeImgs = $$('#demoFade img');
  const fadeSrc = [byId['coffee-03'], byId['bake-06']];
  fadeImgs.forEach((im, i) => { if (fadeSrc[i]) im.src = thumb(fadeSrc[i], 900); });
  let fi = 0;
  if (!reduce) setInterval(() => { fadeImgs.forEach((im, i) => im.classList.toggle('on', i === (fi + 1) % 2)); fi = (fi + 1) % 2; }, 2600);

  const replay = (id) => { const el = document.getElementById(id); el.classList.remove('play'); void el.offsetWidth; el.classList.add('play'); };
  $$('[data-replay]').forEach((b) => b.addEventListener('click', () => replay(b.dataset.replay)));
  const demoIO = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('play'); demoIO.unobserve(e.target); } }), { threshold: 0.5 });
  ['demoRise', 'demoClip'].forEach((id) => demoIO.observe(document.getElementById(id)));

  /* ---------- assets ---------- */
  const IND = ['通用氛围', '咖啡/茶饮', '美甲/美容', '面馆/中式小吃', '花店', '民宿/客栈', '独立书店', '烘焙'];
  const tabs = $('#assetTabs');
  const grid = $('#assetGrid');
  const vidIO = new IntersectionObserver((es) => es.forEach((e) => {
    const v = e.target;
    if (e.isIntersecting) { if (!v.src) v.src = v.dataset.src; v.muted = true; v.play().catch(() => {}); }
    else v.pause();
  }), { threshold: 0.3 });
  function renderAssets(ind) {
    $$('.tab', tabs).forEach((t) => t.classList.toggle('on', t.dataset.ind === ind));
    grid.innerHTML = '';
    const list = ASSETS.filter((a) => a.industry === ind).sort((a, b) => (a.type === b.type ? 0 : a.type === 'video' ? -1 : 1));
    list.forEach((a, i) => {
      const f = document.createElement('figure');
      f.className = 'asset reveal'; f.style.setProperty('--d', i % 4);
      const kind = a.type === 'video' ? '视频 · ' + (a.duration_s ? a.duration_s + '秒' : '') : '图片';
      const media = a.type === 'video'
        ? '<video muted loop playsinline preload="none" data-src="' + a.media_url + '"></video>'
        : '<img src="' + thumb(a, 700) + '" alt="" loading="lazy">';
      f.innerHTML = '<div class="media">' + media + '<span class="badge">' + kind + '</span></div>' +
        '<figcaption><b>' + a.id + '</b> · ' + a.author + ' · ' + a.license + '<br>' + (a.colors || '') + '</figcaption>';
      grid.appendChild(f);
      const v = $('video', f); if (v) vidIO.observe(v);
    });
    watchReveals(grid);
  }
  IND.forEach((ind) => {
    const n = ASSETS.filter((a) => a.industry === ind).length;
    if (!n) return;
    const t = document.createElement('button');
    t.type = 'button'; t.className = 'tab'; t.dataset.ind = ind; t.setAttribute('role', 'tab');
    t.textContent = ind + ' ' + n;
    t.addEventListener('click', () => renderAssets(ind));
    tabs.appendChild(t);
  });
  if (ASSETS.length) renderAssets(IND[0]);

  /* ---------- storyboard ---------- */
  const SHOTS = [
    { t: '首屏', d: '全屏实拍视频按行业轮播（咖啡→美甲→面馆→花店），左下大标题 + 两个按钮，右侧手机框里是对应行业的小程序。', m: '视频交叉淡化 · 底部 4 段进度条 · 标题逐行浮现',
      desk: [['media', 0, 0, 100, 100], ['textw', 6, 50, 42, 6], ['textw', 6, 59, 34, 6], ['textw', 6, 69, 30, 2.5], ['btnw', 6, 77, 14, 6], ['btnw', 22, 77, 14, 6], ['phone', 70, 18, 17, 64], ['textw', 6, 93, 88, 0.8]],
      mob: [['media', 0, 0, 100, 100], ['textw', 8, 54, 82, 4.5], ['textw', 8, 60, 62, 4.5], ['textw', 8, 68, 76, 2], ['btnw', 8, 76, 84, 5], ['btnw', 8, 83, 84, 5], ['textw', 8, 93, 84, 0.6]] },
    { t: '做过的店', d: '横向画廊，慢速自动滚动、悬停暂停；每张卡 = 门店照片 + 前面叠一台手机。标"演示"。', m: '卡片依次浮现 · 手机轻微视差',
      desk: [['text', 6, 9, 36, 6], ['text', 6, 18, 24, 3], ['media', 6, 30, 27, 60], ['phone', 22, 46, 8, 38], ['media', 36, 30, 27, 60], ['phone', 52, 46, 8, 38], ['media', 66, 30, 27, 60], ['phone', 82, 46, 8, 38], ['media', 96, 30, 10, 60]],
      mob: [['text', 8, 6, 70, 4], ['text', 8, 12, 50, 2], ['media', 8, 18, 76, 58], ['phone', 58, 42, 22, 30], ['media', 88, 18, 30, 58]] },
    { t: '能做什么', d: '标签切换「点单 / 预约 / 储值会员 / 官网」；大圆角卡片：实景照片 + 2–3 个浮动界面小卡。', m: '小卡依次飞入并轻微漂浮 · 切换时图片交叉淡化',
      desk: [['text', 6, 8, 44, 6], ['btn', 6, 19, 9, 4.5], ['tint', 17, 19, 9, 4.5], ['tint', 28, 19, 9, 4.5], ['tint', 39, 19, 9, 4.5], ['media', 6, 29, 88, 64], ['ui', 12, 37, 24, 9], ['ui', 62, 53, 24, 9], ['ui', 24, 77, 24, 9]],
      mob: [['text', 8, 5, 80, 3.5], ['btn', 8, 11, 22, 2.8], ['tint', 32, 11, 22, 2.8], ['tint', 56, 11, 22, 2.8], ['media', 6, 17, 88, 74], ['ui', 10, 24, 58, 6], ['ui', 32, 52, 58, 6], ['ui', 10, 80, 58, 6]] },
    { t: '后台也照你的店做', d: '左右两块：两家完全不同的后台，放在各自门店的环境照片上。', m: '滚动到时两块从两侧滑入',
      desk: [['text', 6, 8, 50, 6], ['text', 6, 17, 34, 3], ['media', 6, 26, 43, 66], ['ui', 10, 32, 35, 52], ['media', 51, 26, 43, 66], ['ui', 55, 32, 35, 52]],
      mob: [['text', 8, 5, 80, 3.5], ['media', 6, 13, 88, 38], ['ui', 12, 17, 76, 30], ['media', 6, 55, 88, 38], ['ui', 12, 59, 76, 30]] },
    { t: '我们替你操心', d: '拼块：备案代办、注册审核、改菜单说一声、证书域名自动续期、出问题自动处理。', m: '进度条走动 · 对话气泡弹出',
      desk: [['text', 6, 8, 40, 6], ['tint', 6, 22, 43, 34], ['line', 10, 48, 24, 1.2], ['tint', 51, 22, 21, 34], ['tint', 74, 22, 20, 34], ['tint', 6, 58, 21, 34], ['tint', 29, 58, 43, 34], ['ui', 34, 66, 22, 7], ['tint', 74, 58, 20, 34]],
      mob: [['text', 8, 5, 80, 3.5], ['tint', 6, 12, 88, 18], ['line', 12, 25, 50, 0.8], ['tint', 6, 32, 43, 18], ['tint', 51, 32, 43, 18], ['tint', 6, 52, 88, 18], ['ui', 14, 57, 50, 5], ['tint', 6, 72, 43, 18], ['tint', 51, 72, 43, 18]] },
    { t: '三步上线', d: '大号数字 1-2-3，滚动时一根线把三步连起来。你要做的很少：说说你的店、看预览、扫脸核验。', m: '线条随滚动绘制',
      desk: [['text', 6, 8, 40, 6], ['dark', 8, 32, 8, 14], ['text', 8, 52, 22, 3], ['text', 8, 58, 18, 2.5], ['dark', 40, 32, 8, 14], ['text', 40, 52, 22, 3], ['text', 40, 58, 18, 2.5], ['dark', 72, 32, 8, 14], ['text', 72, 52, 22, 3], ['text', 72, 58, 18, 2.5], ['line', 16, 39, 56, 0.8]],
      mob: [['text', 8, 5, 80, 3.5], ['dark', 10, 16, 14, 7], ['text', 30, 18, 52, 2.2], ['dark', 10, 40, 14, 7], ['text', 30, 42, 52, 2.2], ['dark', 10, 64, 14, 7], ['text', 30, 66, 52, 2.2], ['line', 16.5, 23, 1, 41]] },
    { t: '收尾', d: '全屏门店夜景暖光照片 + 一句话 + 微信二维码 + 按钮。', m: '照片缓慢放大',
      desk: [['media', 0, 0, 100, 100], ['textw', 28, 34, 44, 7], ['textw', 34, 45, 32, 3], ['btnw', 40, 56, 20, 7], ['ui', 62, 54, 8, 12]],
      mob: [['media', 0, 0, 100, 100], ['textw', 10, 38, 80, 5], ['textw', 18, 46, 64, 2.2], ['btnw', 10, 54, 80, 5], ['ui', 36, 63, 28, 12]] }
  ];
  const wire = (cls, rects) => '<div class="wire ' + cls + '">' + rects.map((r) => '<i class="' + r[0] + '" style="left:' + r[1] + '%;top:' + r[2] + '%;width:' + r[3] + '%;height:' + r[4] + '%"></i>').join('') + '</div>';
  $('#storyList').innerHTML = SHOTS.map((s, i) =>
    '<div class="shot reveal"><div class="shot-text"><span class="n">' + (i + 1) + '</span><h3>' + s.t + '</h3><p>' + s.d + '</p><span class="mv">动效：' + s.m + '</span></div>' +
    wire('desk', s.desk) + wire('mob', s.mob) + '</div>').join('');

  watchReveals();
})();
