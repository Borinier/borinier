/* ==========================================================================
   BORINIER 宝来纳尔 — 站点内容（新手只需要改这个文件）
   联系方式、商品、价格、文案、图片路径都放在这里。
   app.js 负责交互功能，平时不用动。
   改完保存，刷新浏览器就能看到变化。
   ========================================================================== */

window.BORINIER_CONFIG = {
  // 你的微信号：页面上所有“加微信”的地方都会同步显示这个
  // 这是占位值，上线前一定要改成你自己的真实微信号
  wechat: 'your_wechat_id',
  // 你的联系邮箱
  email: 'hello@borinier.example',
};

// 商品数据：加商品、改价格、改文案都在这里。
// category 只能是 'blindbox'（盲盒）或 'limited'（限定）。
// tagStyle 可选 'new'（白色标签）、'hot'（粉色标签）、'limited'（黑色标签）。
window.BORINIER_PRODUCTS = [
  {
    id: 'cloud',
    name: '云朵朵',
    series: '怪可爱星球',
    category: 'blindbox',
    price: 69,
    tag: '新品',
    tagStyle: 'new',
    image: 'assets/toy-1.svg',
    tint: '#EAF7FF',
    desc: '软绵绵的云朵精灵，发呆的时候就会飘到你身边。',
    story:
      '软绵绵的云朵精灵，发呆的时候就会飘到你身边。头顶的小星星是她的好朋友，心情不好的时候会偷偷发光。',
    specs: [
      ['尺寸', '约 8 cm'],
      ['材质', 'PVC + ABS'],
      ['包装', '盲盒 + 身份卡'],
      ['随机', '隐藏款 1/72'],
      ['发货', '3–5 个工作日'],
    ],
    note: '盲盒随机发货 · 隐藏款概率 1/72',
  },
  {
    id: 'berry',
    name: '莓莓',
    series: '怪可爱星球',
    category: 'blindbox',
    price: 69,
    tag: '热卖',
    tagStyle: 'hot',
    image: 'assets/toy-2.svg',
    tint: '#FFE8F1',
    desc: '一颗有脾气的草莓，酸酸甜甜，专治不开心。',
    story:
      '一颗有脾气的草莓，酸酸甜甜，专治不开心。头上的叶子是她最宝贝的帽子，谁都不许碰。',
    specs: [
      ['尺寸', '约 8 cm'],
      ['材质', 'PVC + ABS'],
      ['包装', '盲盒 + 身份卡'],
      ['随机', '隐藏款 1/72'],
      ['发货', '3–5 个工作日'],
    ],
    note: '盲盒随机发货 · 隐藏款概率 1/72',
  },
  {
    id: 'lemon',
    name: '柠柠',
    series: '怪可爱星球',
    category: 'blindbox',
    price: 69,
    tag: '新品',
    tagStyle: 'new',
    image: 'assets/toy-3.svg',
    tint: '#FFF7D6',
    desc: '看起来有点酸，其实是个超粘人的小太阳。',
    story:
      '看起来有点酸，其实是个超粘人的小太阳。眨眨眼，是在偷偷想今天吃什么呢。',
    specs: [
      ['尺寸', '约 8 cm'],
      ['材质', 'PVC + ABS'],
      ['包装', '盲盒 + 身份卡'],
      ['随机', '隐藏款 1/72'],
      ['发货', '3–5 个工作日'],
    ],
    note: '盲盒随机发货 · 隐藏款概率 1/72',
  },
  {
    id: 'mint',
    name: '薄荷糖',
    series: '怪可爱星球',
    category: 'blindbox',
    price: 69,
    tag: '新品',
    tagStyle: 'new',
    image: 'assets/toy-4.svg',
    tint: '#E4FBF5',
    desc: '自带凉凉薄荷味的小甜心，蝴蝶结是她的本体。',
    story:
      '自带凉凉薄荷味的小甜心，蝴蝶结是她的本体。喜欢在夏天出没，也喜欢被摸头。',
    specs: [
      ['尺寸', '约 8 cm'],
      ['材质', 'PVC + ABS'],
      ['包装', '盲盒 + 身份卡'],
      ['随机', '隐藏款 1/72'],
      ['发货', '3–5 个工作日'],
    ],
    note: '盲盒随机发货 · 隐藏款概率 1/72',
  },
  {
    id: 'grape',
    name: '葡萄星',
    series: '怪可爱星球',
    category: 'limited',
    price: 129,
    tag: '限定',
    tagStyle: 'limited',
    image: 'assets/toy-5.svg',
    tint: '#EFEAFF',
    desc: '来自葡萄星球的访客，头顶的星星会发光。',
    story:
      '来自葡萄星球的访客，头顶的星星会发光。每一只都带独立编号，只在重要日子出现。',
    specs: [
      ['尺寸', '约 12 cm'],
      ['材质', 'PVC + ABS'],
      ['包装', '礼盒 + 独立编号'],
      ['限量', '200 体'],
      ['发货', '3–5 个工作日'],
    ],
    note: '限量 200 体 · 每只带独立编号',
  },
  {
    id: 'cream',
    name: '奶油兔',
    series: '怪可爱星球',
    category: 'limited',
    price: 129,
    tag: '限定',
    tagStyle: 'limited',
    image: 'assets/toy-6.svg',
    tint: '#FFF4E8',
    desc: '奶油味的长耳兔，抱起来像一块刚出炉的舒芙蕾。',
    story:
      '奶油味的长耳兔，抱起来像一块刚出炉的舒芙蕾。看起来软乎乎，其实很会照顾人。',
    specs: [
      ['尺寸', '约 12 cm'],
      ['材质', 'PVC + ABS'],
      ['包装', '礼盒 + 独立编号'],
      ['限量', '200 体'],
      ['发货', '3–5 个工作日'],
    ],
    note: '限量 200 体 · 每只带独立编号',
  },
];
