// 首页文案与演示数据。店铺均为演示，非真实客户。

export const BRAND = '鯨河建站';

/** 首屏：按行业轮播。land = 电脑端横版视频，port = 手机端竖版视频 */
export const HERO_SETS = [
  {
    key: 'coffee', label: '咖啡 · 茶饮', shop: '山野咖啡',
    land: 'coffee-v3', port: 'coffee-v1', posterLand: 'coffee-03', posterPort: 'coffee-04',
    skin: { bg: '#EFE7DA', head: '#2F3E2C', btn: '#C8643B', ink: '#1B1714' },
    screen: { tag: '到店前点好', line: '前面还有 3 杯', rows: ['桂花燕麦拿铁', '山野美式', '冷萃 12 小时'] },
  },
  {
    key: 'nail', label: '美甲', shop: '青禾美甲',
    // 横版美甲视频不合适（手套 + 非本地场景），电脑端改用静图慢推
    land: null, port: 'nail-v1', posterLand: 'nail-07', posterPort: 'nail-06',
    skin: { bg: '#FBF4F1', head: '#5B2A45', btn: '#7E9A6B', ink: '#3A1A2C' },
    screen: { tag: '先选技师，再约时间', line: '小禾 · 明天 13:00', rows: ['单色 + 猫眼', '次卡剩 6 次', '作品集 48 张'] },
  },
  {
    key: 'noodle', label: '面馆', shop: '阿福面馆',
    // 竖版煎饺视频蒸汽太重、画面发白，手机端改用"筷子挑面"静图慢推
    land: 'mood-v1', port: null, posterLand: 'noodle-03', posterPort: 'mood-01',
    skin: { bg: '#FFF8EE', head: '#B3261E', btn: '#B3261E', ink: '#2A1612' },
    screen: { tag: '扫桌码点面', line: '后厨已接单 · 约 8 分钟', rows: ['红油牛肉面', '加一份浇头', '3 号桌'] },
  },
  {
    key: 'flower', label: '花店', shop: '小满花店',
    land: 'flower-v3', port: 'flower-v1', posterLand: 'flower-01', posterPort: 'flower-02',
    skin: { bg: '#FAFCF7', head: '#3E5B32', btn: '#D96C80', ink: '#1F2A1A' },
    screen: { tag: '今天的花', line: '18:00 前送到', rows: ['芍药 · 牛皮纸', '贺卡代写', '同城配送'] },
  },
];

/** 做过的店（演示） */
export const CASES = [
  { shop: '山野咖啡', city: '杭州', kind: '小程序', photo: 'coffee-03', tags: ['排号取杯', '储值卡'], skin: HERO_SETS[0].skin, line: '前面还有 3 杯' },
  { shop: '青禾美甲', city: '成都', kind: '小程序', photo: 'nail-06', tags: ['选技师', '次卡提醒'], skin: HERO_SETS[1].skin, line: '小禾 · 13:00' },
  { shop: '拾光民宿', city: '大理', kind: '官网', photo: 'stay-01', tags: ['房态日历', '在线询价'], skin: { bg: '#F2F6F7', head: '#2D4A55', btn: '#D8B26E', ink: '#16242A' }, line: '洱海边的六间房' },
  { shop: '阿福面馆', city: '苏州', kind: '小程序', photo: 'noodle-03', tags: ['扫桌码点单', '后厨分单'], skin: HERO_SETS[2].skin, line: '后厨已接单' },
  { shop: '小满花店', city: '厦门', kind: '小程序', photo: 'flower-05', tags: ['今日花材', '定时配送'], skin: HERO_SETS[3].skin, line: '今天的花' },
  { shop: '一隅书店', city: '南京', kind: '官网', photo: 'book-05', tags: ['读书会报名', '会员借阅'], skin: { bg: '#F1EFF8', head: '#2E2A4F', btn: '#E0A040', ink: '#1C1A30' }, line: '本周读书会' },
  { shop: '麦田烘焙', city: '宁波', kind: '小程序', photo: 'bake-01', tags: ['蛋糕预订', '新品上架'], skin: { bg: '#FFF6EA', head: '#8A4B1F', btn: '#C98A3B', ink: '#2A1A0E' }, line: '圣诞蛋糕开订' },
];

/** 能做什么：标签切换 */
export const FEATURES = [
  {
    key: 'order', label: '点单', photo: 'mood-02',
    try: { mini: 'coffee', start: 'menu', label: '点开山野咖啡，点一杯试试' },
    title: '到店前点好，到了就取',
    desc: '扫码点单、外送、排号取杯，客人在手机上能看到"前面还有几杯"，你在吧台看到的是出杯看板。',
    cards: [
      { dot: '#2F3E2C', small: '山野咖啡 · 取杯号 A027', big: '前面还有 3 杯' },
      { dot: '#C8643B', small: '新订单 · 自取', big: '桂花燕麦拿铁 × 2' },
      { dot: '#8A8D93', small: '今日限定', big: '剩 18 杯' },
    ],
  },
  {
    key: 'book', label: '预约', photo: 'nail-07',
    try: { mini: 'nail', start: 'book', label: '点开青禾美甲，约一次试试' },
    title: '先选人，再选时间',
    desc: '技师、作品集、可约时段一目了然；预约提醒、改期、次卡核销都在小程序里完成。',
    cards: [
      { dot: '#5B2A45', small: '青禾美甲 · 已预约', big: '小禾 · 明天 13:00' },
      { dot: '#7E9A6B', small: '单色 10 次卡', big: '还剩 6 次' },
      { dot: '#C9A0B5', small: '作品集', big: '新上架 3 款' },
    ],
  },
  {
    key: 'member', label: '储值会员', photo: 'mood-03',
    try: { mini: 'coffee', start: 'wallet', label: '点开山野咖啡的储值页' },
    title: '熟客多来几次',
    desc: '储值、积分、生日优惠、到期提醒。规则按你的店定，改起来说一声就行。',
    cards: [
      { dot: '#C8643B', small: '储值到账', big: '+¥345 · 充 300 送 45' },
      { dot: '#2F3E2C', small: '会员', big: '312 位' },
      { dot: '#B0532C', small: '生日当月', big: '8 折券已发送' },
    ],
  },
  {
    key: 'site', label: '官网', photo: 'stay-02',
    try: { mini: 'stay', start: 'home', label: '点开拾光民宿的官网' },
    title: '在搜索和地图里，被找到',
    desc: '门店介绍、房型或作品页、在线询价。打开快、手机上好看，询价直接到你微信。',
    cards: [
      { dot: '#2D4A55', small: '拾光民宿 · 新询价', big: '2 晚 · 12 月 20 日' },
      { dot: '#D8B26E', small: '本周房态', big: '还剩 3 间' },
      { dot: '#6E665D', small: '近 7 天访问', big: '▲ 22%' },
    ],
  },
];

/** 我们替你操心 */
export const CARE = [
  { key: 'icp', title: '备案代办', desc: '材料我们准备、我们提交。你只需按提醒在手机上做一次人脸核验。' },
  { key: 'chat', title: '改菜单，说一声', desc: '上新、改价、换图，在微信里发一句话，我们来改。' },
  { key: 'review', title: '注册和审核', desc: '小程序注册、提交审核、被驳回后修改重提，全程我们跑。' },
  { key: 'cert', title: '证书和域名', desc: '到期前提醒并办好续期 [要付费的续费怎么确认，待定]，不会某天突然打不开。' },
  { key: 'ops', title: '出问题，先处理', desc: '下单变慢、页面报错，发现了就先处理，处理完告诉你。' },
];

/** 三步上线 */
export const STEPS = [
  { n: '1', title: '说说你的店', you: '卖什么、客人怎么来、你最烦什么，聊 [X] 分钟。', us: '整理成一页需求，发你确认。' },
  { n: '2', title: '看预览', you: '在手机上点一点，不喜欢就直说。', us: '按你的店做出来，连同你的后台，照你的意见改 [修改几轮待定]。' },
  { n: '3', title: '上线', you: '按提醒扫脸核验，提供营业执照照片。', us: '注册、审核、备案材料，全部我们来跑。' },
];
