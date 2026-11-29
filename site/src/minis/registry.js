import Coffee from './apps/Coffee.jsx';
import Nail from './apps/Nail.jsx';
import Noodle from './apps/Noodle.jsx';
import Flower from './apps/Flower.jsx';
import Bakery from './apps/Bakery.jsx';
import Stay from '../webs/apps/Stay.jsx';
import Books from '../webs/apps/Books.jsx';

/**
 * 五家演示店的小程序。made = 这家店为什么长这样（按店定的设计决定），try = 弹窗里的"试试看"。
 * 店铺、价格、数字均为演示。
 */
export const MINIS = {
  coffee: {
    comp: Coffee, name: '山野咖啡', city: '杭州', kind: '社区咖啡馆', dot: '#C8643B', glow: 'rgba(200, 100, 59, .22)',
    made: ['首页第一眼就是取杯进度：前面还有几杯', '储值 95 折直接算在结算页里，不用另外找', '限定款写着今天还剩几杯，卖完自动标售罄'],
    try: ['点首页的桂花燕麦拿铁，选杯型和奶', '去「点单」再加一杯，用储值结算', '回「订单」，看取杯进度自己往前走'],
  },
  nail: {
    comp: Nail, name: '青禾美甲', city: '成都', kind: '预约制美甲店', dot: '#C98FA8', glow: 'rgba(160, 80, 120, .24)',
    made: ['没有底部标签栏：客人进来就是为了约一次', '先选技师再选时间，约满的时段直接灰掉', '次卡还剩几次放在第一屏，确认页一键抵扣'],
    try: ['点一位技师的头像，直接约 TA', '在作品集里挑一款，点「约同款」', '走到确认页，把次卡抵扣关掉再打开'],
  },
  noodle: {
    comp: Noodle, name: '阿福面馆', city: '苏州', kind: '扫桌码点餐', dot: '#E8A33D', glow: 'rgba(179, 38, 30, .24)',
    made: ['扫桌上的码进来就是菜单，第一屏写着几号桌', '面型、汤、辣度、加料一次选完，像跟老板说话', '下单后能看后厨进度，不用举手问'],
    try: ['点招牌红油牛肉面，选辣度和加料', '去「小吃」加一笼小笼，下单', '等几秒，看后厨进度往前走'],
  },
  flower: {
    comp: Flower, name: '小满花店', city: '厦门', kind: '每天上新的花店', dot: '#D96C80', glow: 'rgba(110, 150, 90, .22)',
    made: ['首页只放今天的花，每束写着还剩几束', '配送时段按今天排，快满的会提醒', '贺卡不会写？点一个场合，帮你写好'],
    try: ['挑一束，换个大小看价格变化', '贺卡点「纪念日」，再改两个字', '下单，看看接单后的样子'],
  },
  bakery: {
    comp: Bakery, name: '麦田烘焙', city: '宁波', kind: '社区面包店', dot: '#C98A3B', glow: 'rgba(201, 138, 59, .24)',
    made: ['首页是今天的出炉时刻表：几点出什么', '圣诞礼盒单独一页预订，卡片上写什么当场看到', '集章卡放在首页，熟客一眼看到还差几个'],
    try: ['点「肉桂卷出炉提醒我」', '进圣诞礼盒，改卡片上的字', '选日期和口味，付定金'],
  },
};

export const ORDER = ['coffee', 'nail', 'noodle', 'flower', 'bakery'];

/** 两家演示官网。url 只是浏览器地址栏里的装饰（.demo 不是真实域名） */
export const WEBS = {
  stay: {
    type: 'web', comp: Stay, name: '拾光民宿', city: '大理', kind: '民宿官网', url: 'shiguang.demo', dot: '#D8B26E', glow: 'rgba(80, 120, 135, .26)',
    made: ['首页先给人看院子和房间，话说得很少', '房态日历直接显示哪天还剩几间，满了的日子灰掉', '选好日期一键发询价，店主在微信里回复'],
    try: ['点「查房态」，选入住和退房的日子', '进一间房，看这间房自己的空房日历', '切到手机版，看同一个官网在手机上的样子'],
  },
  books: {
    type: 'web', comp: Books, name: '一隅书店', city: '南京', kind: '独立书店官网', url: 'yiyu-books.demo', dot: '#E0A040', glow: 'rgba(90, 80, 160, .26)',
    made: ['首页就告诉你：下一场读书会是哪天、还剩几个位置', '报名不用注册，填个称呼就拿到入场券', '会员借阅写成三步，一眼看懂'],
    try: ['点首页的「下一场读书会」，报个名', '去「店员在读」，点开一本书看推荐语', '切到手机版，打开右上角的菜单'],
  },
};
export const WEB_ORDER = ['stay', 'books'];

/** 弹窗里能切换的全部（小程序 + 官网） */
export const ALL = { ...Object.fromEntries(ORDER.map((k) => [k, { type: 'mini', ...MINIS[k] }])), ...WEBS };

/** 首页数据里的店名 → 小程序 */
export const BY_SHOP = Object.fromEntries([...ORDER, ...WEB_ORDER].map((k) => [ALL[k].name, k]));
