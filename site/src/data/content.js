// 首页文案与演示数据。店铺均为演示，非真实客户。

export const BRAND = '鯨河建站';

/** 首屏：按行业轮播。land = 电脑端横版视频，port = 手机端竖版视频 */
export const HERO_SETS = [
  {
    key: 'coffee', label: '茶饮 · 烘焙', shop: '山野咖啡',
    land: 'coffee-v3', port: 'coffee-v1', posterLand: 'coffee-03', posterPort: 'coffee-04',
    skin: { bg: '#EFE7DA', head: '#2F3E2C', btn: '#C8643B', ink: '#1B1714' },
    screen: { tag: '到店前点好', line: '前面还有 3 杯', rows: ['桂花燕麦拿铁', '山野美式', '冷萃 12 小时'] },
  },
  {
    key: 'nail', label: '美业 · 预约', shop: '青禾美甲',
    // 横版美甲视频不合适（手套 + 非本地场景），电脑端改用静图慢推
    land: null, port: 'nail-v1', posterLand: 'nail-07', posterPort: 'nail-06',
    skin: { bg: '#FBF4F1', head: '#5B2A45', btn: '#7E9A6B', ink: '#3A1A2C' },
    screen: { tag: '先选技师，再约时间', line: '小禾 · 明天 13:00', rows: ['单色 + 猫眼', '次卡剩 6 次', '作品集 48 张'] },
  },
  {
    key: 'noodle', label: '餐饮 · 同城', shop: '阿福面馆',
    // 竖版煎饺视频蒸汽太重、画面发白，手机端改用"筷子挑面"静图慢推
    land: 'mood-v1', port: null, posterLand: 'noodle-03', posterPort: 'mood-01',
    skin: { bg: '#FFF8EE', head: '#B3261E', btn: '#B3261E', ink: '#2A1612' },
    screen: { tag: '扫桌码点面', line: '后厨已接单 · 约 8 分钟', rows: ['红油牛肉面', '加一份浇头', '3 号桌'] },
  },
  {
    key: 'flower', label: '鲜花 · 零售', shop: '小满花店',
    land: 'flower-v3', port: 'flower-v1', posterLand: 'flower-01', posterPort: 'flower-02',
    skin: { bg: '#FAFCF7', head: '#3E5B32', btn: '#D96C80', ink: '#1F2A1A' },
    screen: { tag: '今天的花', line: '18:00 前送到', rows: ['芍药 · 牛皮纸', '贺卡代写', '同城配送'] },
  },
];

/** 做过的店（演示） */
export const CASES = [
  { shop: '山野咖啡', city: '杭州', kind: '小程序', photo: 'coffee-03', tags: ['排号取杯', '储值卡'], skin: HERO_SETS[0].skin, line: '前面还有 3 杯' },
  { shop: '青禾美甲', city: '成都', kind: '小程序', photo: 'nail-06', tags: ['选技师', '次卡提醒'], skin: HERO_SETS[1].skin, line: '小禾 · 13:00' },
  { shop: '拾光民宿', city: '大理', kind: '官网', photo: 'stay-01', tags: ['房态日历', '实景展示'], skin: { bg: '#F2F6F7', head: '#2D4A55', btn: '#D8B26E', ink: '#16242A' }, line: '洱海边的六间房' },
  { shop: '阿福面馆', city: '苏州', kind: '小程序', photo: 'noodle-03', tags: ['扫码点单', '到店自提'], skin: HERO_SETS[2].skin, line: '后厨已接单' },
  { shop: '小满花店', city: '厦门', kind: '小程序', photo: 'flower-05', tags: ['今日花材', '定时配送'], skin: HERO_SETS[3].skin, line: '今天的花' },
  { shop: '一隅书店', city: '南京', kind: '官网', photo: 'book-05', tags: ['读书会报名', '会员借阅'], skin: { bg: '#F1EFF8', head: '#2E2A4F', btn: '#E0A040', ink: '#1C1A30' }, line: '本周读书会' },
  { shop: '麦田烘焙', city: '宁波', kind: '小程序', photo: 'bake-01', tags: ['蛋糕预订', '新品上架'], skin: { bg: '#FFF6EA', head: '#8A4B1F', btn: '#C98A3B', ink: '#2A1A0E' }, line: '圣诞蛋糕开订' },
];

/** 能做什么：标签切换 */
export const FEATURES = [
  {
    key: 'order', label: '线上下单', photo: 'mood-02',
    try: { mini: 'coffee', start: 'menu', label: '体验点单样板 · 山野咖啡' },
    title: '线上直接下单，自提配送皆可',
    desc: '无论是提前下单免排队、限量商品控库存，还是同城外送，顾客端提示清楚明白，你的接单看板也一目了然。',
    note: '以上为「山野咖啡」样板示意，各行业均可按需调整。',
    cards: [
      { dot: '#2F3E2C', small: '山野咖啡 · 取杯号 A027', big: '前面还有 3 杯' },
      { dot: '#C8643B', small: '新订单 · 自取', big: '桂花燕麦拿铁 × 2' },
      { dot: '#8A8D93', small: '今日限定', big: '剩 18 杯' },
    ],
  },
  {
    key: 'book', label: '到店预约', photo: 'nail-07',
    try: { mini: 'nail', start: 'book', label: '体验预约样板 · 青禾美甲' },
    title: '在线选时预约，排期清晰不乱',
    desc: '不管是约人员、约场地还是约上门服务，可约时段与作品展示一目了然；临期提醒、改期和次卡核销都能在线完成。',
    note: '以上为「青禾美甲」样板示意，各行业均可按需调整。',
    cards: [
      { dot: '#5B2A45', small: '青禾美甲 · 已预约', big: '小禾 · 明天 13:00' },
      { dot: '#7E9A6B', small: '单色 10 次卡', big: '还剩 6 次' },
      { dot: '#C9A0B5', small: '作品集', big: '新上架 3 款' },
    ],
  },
  {
    key: 'member', label: '会员储值', photo: 'mood-03',
    try: { mini: 'coffee', start: 'wallet', label: '体验储值样板 · 山野咖啡' },
    title: '储值积分发券，轻松留住熟客',
    desc: '支持充值赠送、消费积分、等级折扣与生日自动发券。营销规则贴合你的经营节奏，日常在后台就能随时调整。',
    note: '以上为「山野咖啡」样板示意，各行业均可按需调整。',
    cards: [
      { dot: '#C8643B', small: '储值到账', big: '+¥345 · 充 300 送 45' },
      { dot: '#2F3E2C', small: '会员', big: '312 位' },
      { dot: '#B0532C', small: '生日当月', big: '8 折券已发送' },
    ],
  },
  {
    key: 'site', label: '品牌官网', photo: 'stay-02',
    try: { mini: 'stay', start: 'home', label: '体验官网样板 · 拾光民宿' },
    title: '展示品牌实力，把访问变咨询',
    desc: '适配企业介绍、案例作品与空间预订展示。电脑和手机打开都流畅耐看，客户提交询价或留资，消息实时推送。',
    note: '以上为「拾光民宿」样板示意，各行业均可按需调整。',
    cards: [
      { dot: '#2D4A55', small: '拾光民宿 · 新询价', big: '2 晚 · 12 月 20 日' },
      { dot: '#D8B26E', small: '本周房态', big: '还剩 3 间' },
      { dot: '#6E665D', small: '近 7 天访问', big: '▲ 22%' },
    ],
  },
];

/** 我们替你操心 */
export const CARE = [
  { key: 'icp', title: '备案代办', desc: '材料整理与管局提交全由我们代办，你只需手机人脸核验一次。' },
  { key: 'chat', title: '调版面、加栏目，说一声', desc: '调页面排版、换活动视觉或增减栏目，发句微信我们帮你改。' },
  { key: 'review', title: '认证与审核', desc: '微信认证、注册与提交审核全程代跑；遇驳回由我们修改重提，直到顺利发布上线。' },
  { key: 'cert', title: '证书与域名', desc: 'SSL 证书到期自动续签；域名与服务器到期前提前提醒你确认续费，避免突然断连。' },
  { key: 'ops', title: '日常巡检维护', desc: '实时监测服务器与接口状态，遇访问高峰或异常波动及时处理恢复，保障全天稳定运行。' },
];

/** 三步上线 */
export const STEPS = [
  { n: '1', title: '沟通需求', you: '简单聊聊业务场景与想法，不用准备文档。', us: '梳理功能清单与明确报价方案，发你确认。' },
  { n: '2', title: '定制预览', you: '在手机或电脑上实际体验，有想法直接提。', us: '定制前后台页面，按你的反馈打磨确认。' },
  { n: '3', title: '代办上线', you: '提供营业执照等基础资料，配合扫码核验。', us: '代办认证、审核与备案，调试妥当正式上线。' },
];
