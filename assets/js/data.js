// =====================================================================
//  STORE CONFIG — edit this one file to change the shop.
//  Everything here is a PLACEHOLDER / EXAMPLE until you replace it.
//
//  Text fields that customers see come in three languages:
//    { km: "ខ្មែរ", en: "English", zh: "中文" }
//  If a language is missing, the site falls back to English.
// =====================================================================
window.SHOP = {
  store: {
    // Shop name shown in the header, hero, footer, page titles and order message.
    name: "Shop Name",
    // true = show a "placeholder" badge next to the name. Set to false once you have a real name.
    namePlaceholder: true,

    // Telegram group/channel/user that receives orders. Orders open:  <telegram>?text=<order>
    telegram: "https://t.me/your_group", // PLACEHOLDER — replace with your real t.me link
    // Facebook page link (header, footer, home page).
    facebook: "https://facebook.com/your_page", // PLACEHOLDER — replace with your real page
    // true = show a "(placeholder link)" note next to the Telegram/Facebook buttons.
    linksPlaceholder: true,

    // Delivery policy (USD). Free delivery when subtotal >= threshold.
    freeDelivery: {
      local: 8,      // Phnom Penh and Kandal
      provinces: 10, // every other province
    },
    localProvinces: ["phnom-penh", "kandal"], // ids from `provinces` below that use the `local` threshold
    shippingFee: 1.5, // fee charged below the free-delivery threshold

    defaultLang: "km", // km | en | zh — Khmer is the default for first-time visitors
  },

  // Product categories (used by the filter chips on the Products page).
  categories: [
    { id: "phone", name: { km: "គ្រឿងបន្លាស់ទូរស័ព្ទ", en: "Phone accessories", zh: "手机配件" } },
    { id: "home", name: { km: "ផ្ទះ និងសួន", en: "Home & garden", zh: "家居园艺" } },
    { id: "fashion", name: { km: "គ្រឿងលម្អ", en: "Accessories", zh: "饰品" } },
  ],

  // EXAMPLE products. `example: true` shows the "Example" badge — remove it for real products.
  // `img` is a path inside the site (keep it relative, e.g. "assets/img/my-photo.webp").
  products: [
    {
      id: "phone-case", category: "phone", price: 2.5, example: true,
      img: "assets/img/example-phone-case.svg",
      name: { km: "ស្រោមទូរស័ព្ទ", en: "Phone case", zh: "手机壳" },
      short: {
        km: "ស្រោមការពារទន់ ស្ដើង ការពារការកោស និងការប៉ះទង្គិច។",
        en: "Slim soft case that protects against scratches and bumps.",
        zh: "轻薄软壳，防刮防磕。",
      },
      specs: [
        { km: "សម្ភារៈ TPU ទន់", en: "Soft TPU material", zh: "柔软 TPU 材质" },
        { km: "មានច្រើនម៉ូដែល — សួរតាម Telegram", en: "Many phone models — ask on Telegram", zh: "多种机型可选，请在 Telegram 咨询" },
      ],
    },
    {
      id: "tempered-glass", category: "phone", price: 2.0, example: true,
      img: "assets/img/example-tempered-glass.svg",
      name: { km: "កញ្ចក់ការពារអេក្រង់", en: "Tempered glass screen protector", zh: "钢化玻璃膜" },
      short: {
        km: "ការពារអេក្រង់ពីការកោស និងការបែក។",
        en: "Protects your screen from scratches and cracks.",
        zh: "保护屏幕，防刮防碎。",
      },
      specs: [
        { km: "រឹង 9H", en: "9H hardness", zh: "9H 硬度" },
        { km: "ងាយស្រួលបិទ", en: "Easy to apply", zh: "易于贴合" },
      ],
    },
    {
      id: "cable", category: "phone", price: 2.5, example: true,
      img: "assets/img/example-cable.svg",
      name: { km: "ខ្សែសាក USB", en: "USB charging cable", zh: "USB 充电线" },
      short: {
        km: "ខ្សែសាក និងផ្ទេរទិន្នន័យ ប្រវែង ១ ម៉ែត្រ។",
        en: "1 m cable for charging and data.",
        zh: "1 米充电数据线。",
      },
      specs: [
        { km: "មានក្បាលច្រើនប្រភេទ", en: "Several connector types", zh: "多种接口可选" },
        { km: "ប្រវែង ១ ម៉ែត្រ", en: "1 m long", zh: "长 1 米" },
      ],
    },
    {
      id: "charger", category: "phone", price: 5.0, example: true,
      img: "assets/img/example-charger.svg",
      name: { km: "ក្បាលសាក", en: "Wall charger", zh: "充电头" },
      short: {
        km: "ក្បាលសាក USB សម្រាប់ទូរស័ព្ទ។",
        en: "USB wall charger for phones.",
        zh: "手机 USB 充电头。",
      },
      specs: [
        { km: "ប្រើជាមួយភ្លើងផ្ទះ 220V", en: "Works with 220 V home sockets", zh: "适用 220V 家用插座" },
        { km: "គាំទ្រការសាករហ័ស", en: "Fast charging support", zh: "支持快充" },
      ],
    },
    {
      id: "solar-step-light", category: "home", price: 3.0, example: true,
      img: "assets/img/example-solar-step-light.svg",
      name: { km: "ភ្លើងជណ្ដើរថាមពលព្រះអាទិត្យ", en: "Solar step light", zh: "太阳能台阶灯" },
      short: {
        km: "សាកដោយពន្លឺថ្ងៃ ហើយភ្លឺដោយស្វ័យប្រវត្តិពេលយប់។",
        en: "Charges in the sun and turns on by itself at night.",
        zh: "白天太阳能充电，夜间自动亮灯。",
      },
      specs: [
        { km: "មិនចាំបាច់ភ្ជាប់ខ្សែភ្លើង", en: "No wiring needed", zh: "无需接线" },
        { km: "ធន់នឹងទឹកភ្លៀង", en: "Rain resistant", zh: "防雨" },
      ],
    },
    {
      id: "earrings", category: "fashion", price: 1.5, example: true,
      img: "assets/img/example-earrings.svg",
      name: { km: "ក្រវិល", en: "Earrings", zh: "耳环" },
      short: {
        km: "ក្រវិលសាមញ្ញ ស្រាល ពាក់បានរាល់ថ្ងៃ។",
        en: "Simple, lightweight earrings for every day.",
        zh: "简约轻巧，日常百搭。",
      },
      specs: [
        { km: "១ គូ", en: "1 pair", zh: "1 对" },
        { km: "ស្រាល", en: "Lightweight", zh: "轻巧" },
      ],
    },
  ],

  // FAQ. {local}, {provinces} and {fee} are replaced with the delivery settings above.
  faq: [
    {
      q: { km: "តើដឹកជញ្ជូនរយៈពេលប៉ុន្មាន?", en: "How long does delivery take?", zh: "配送需要多久？" },
      a: {
        km: "ភ្នំពេញ និងកណ្ដាល ជាធម្មតា ១–២ ថ្ងៃ។ ខេត្តផ្សេងៗ ២–៤ ថ្ងៃ។",
        en: "Phnom Penh and Kandal usually 1–2 days. Other provinces 2–4 days.",
        zh: "金边和干丹通常 1–2 天，其他省份 2–4 天。",
      },
    },
    {
      q: { km: "តើបង់ប្រាក់ដោយរបៀបណា? អាចបង់ពេលទទួលទំនិញបានទេ?", en: "How do I pay? Can I pay at delivery?", zh: "怎么付款？可以收货时再付吗？" },
      a: {
        km: "មិនបានទេ។ ការបង់ប្រាក់ត្រូវធ្វើជាមុនតាម ABA KHQR ក្នុង Telegram៖ ផ្ញើការបញ្ជាទិញ → យើងផ្ញើព័ត៌មានបង់ប្រាក់ជាឯកជនក្នុង chat → បង់តាម KHQR ហើយផ្ញើរូបថតបង្កាន់ដៃ → យើងដឹកជូន។",
        en: "Not at delivery — payment is prepaid by ABA KHQR in Telegram: send your order → we send the payment details privately in the chat → pay by KHQR and send the payment screenshot → we ship.",
        zh: "不可以。需通过 Telegram 用 ABA KHQR 预付款：发送订单 → 我们在聊天中私下发送付款信息 → 用 KHQR 付款并发送付款截图 → 我们发货。",
      },
    },
    {
      q: { km: "ពេលណាទើបដឹកជូនឥតគិតថ្លៃ?", en: "When is delivery free?", zh: "什么时候免运费？" },
      a: {
        km: "ភ្នំពេញ និងកណ្ដាល ពេលទិញចាប់ពី {local} ឡើងទៅ។ ខេត្តផ្សេងៗ ចាប់ពី {provinces} ឡើងទៅ។ ក្រោមនេះ ថ្លៃដឹក {fee}។",
        en: "Phnom Penh and Kandal: orders of {local} or more. Other provinces: {provinces} or more. Below that, delivery costs {fee}.",
        zh: "金边和干丹满 {local}，其他省份满 {provinces} 免运费。未满收取运费 {fee}。",
      },
    },
    {
      q: { km: "តើបញ្ជាទិញដោយរបៀបណា?", en: "How do I order?", zh: "如何下单？" },
      a: {
        km: "ដាក់ទំនិញក្នុងកន្ត្រក បំពេញព័ត៌មាន រួចចុច «ផ្ញើការបញ្ជាទិញតាម Telegram»។ យើងនឹងផ្ញើព័ត៌មានបង់ប្រាក់ ABA KHQR ក្នុង Telegram។ បង់រួច សូមផ្ញើរូបថតបង្កាន់ដៃ ហើយយើងដឹកជូន។",
        en: "Add items to your cart, fill in your details and press “Send order on Telegram”. We send the ABA KHQR payment details in Telegram; once you pay and send the screenshot, we ship.",
        zh: "把商品加入购物车，填写信息后点击“通过 Telegram 发送订单”。我们会在 Telegram 中发送 ABA KHQR 付款信息；你付款并发送截图后，我们发货。",
      },
    },
    {
      q: { km: "ទំនិញមកពីណា?", en: "Where do the products come from?", zh: "商品从哪里来？" },
      a: {
        km: "យើងនាំចូលទំនិញពីប្រទេសចិន។",
        en: "We import our products from China.",
        zh: "我们的商品从中国进口。",
      },
    },
  ],

  // Cambodian capital + provinces for the delivery form. Keep the ids used in `localProvinces`.
  provinces: [
    { id: "phnom-penh", km: "ភ្នំពេញ", en: "Phnom Penh", zh: "金边" },
    { id: "kandal", km: "កណ្ដាល", en: "Kandal", zh: "干丹" },
    { id: "banteay-meanchey", km: "បន្ទាយមានជ័យ", en: "Banteay Meanchey", zh: "班迭棉吉" },
    { id: "battambang", km: "បាត់ដំបង", en: "Battambang", zh: "马德望" },
    { id: "kampong-cham", km: "កំពង់ចាម", en: "Kampong Cham", zh: "磅湛" },
    { id: "kampong-chhnang", km: "កំពង់ឆ្នាំង", en: "Kampong Chhnang", zh: "磅清扬" },
    { id: "kampong-speu", km: "កំពង់ស្ពឺ", en: "Kampong Speu", zh: "磅士卑" },
    { id: "kampong-thom", km: "កំពង់ធំ", en: "Kampong Thom", zh: "磅同" },
    { id: "kampot", km: "កំពត", en: "Kampot", zh: "贡布" },
    { id: "kep", km: "កែប", en: "Kep", zh: "白马" },
    { id: "koh-kong", km: "កោះកុង", en: "Koh Kong", zh: "戈公" },
    { id: "kratie", km: "ក្រចេះ", en: "Kratie", zh: "桔井" },
    { id: "mondulkiri", km: "មណ្ឌលគិរី", en: "Mondulkiri", zh: "蒙多基里" },
    { id: "oddar-meanchey", km: "ឧត្ដរមានជ័យ", en: "Oddar Meanchey", zh: "奥多棉吉" },
    { id: "pailin", km: "ប៉ៃលិន", en: "Pailin", zh: "拜林" },
    { id: "preah-sihanouk", km: "ព្រះសីហនុ", en: "Preah Sihanouk", zh: "西哈努克" },
    { id: "preah-vihear", km: "ព្រះវិហារ", en: "Preah Vihear", zh: "柏威夏" },
    { id: "prey-veng", km: "ព្រៃវែង", en: "Prey Veng", zh: "波萝勉" },
    { id: "pursat", km: "ពោធិ៍សាត់", en: "Pursat", zh: "菩萨" },
    { id: "ratanakiri", km: "រតនគិរី", en: "Ratanakiri", zh: "腊塔纳基里" },
    { id: "siem-reap", km: "សៀមរាប", en: "Siem Reap", zh: "暹粒" },
    { id: "stung-treng", km: "ស្ទឹងត្រែង", en: "Stung Treng", zh: "上丁" },
    { id: "svay-rieng", km: "ស្វាយរៀង", en: "Svay Rieng", zh: "柴桢" },
    { id: "takeo", km: "តាកែវ", en: "Takeo", zh: "茶胶" },
    { id: "tbong-khmum", km: "ត្បូងឃ្មុំ", en: "Tbong Khmum", zh: "特本克蒙" },
  ],
};
