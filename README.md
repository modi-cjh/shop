# Shop Name · Cambodia online shop (static)

**Live site:** https://modi-cjh.github.io/shop/

A mobile-first shop website for a Cambodian retail shop that imports goods from China and sells through Facebook and TikTok. Customers add products to a cart and send the order to a **Telegram group**; payment is **prepaid by ABA / KHQR** inside Telegram. There is no payment on the website and no backend.

> Forked from [voltio-demo](https://github.com/kilianvega-dev/voltio-demo) by Kilian Vega (MIT License). See [CREDITS.md](CREDITS.md).

**Everything is a placeholder for now:** the shop name ("Shop Name"), the 6 products, the images, and the Telegram/Facebook links are examples and are labelled as such on the site.

## Features

- **Three languages:** Khmer (default), English and 中文. Switcher at the top of every page; the choice is saved in the browser (`localStorage`).
- **Prices in USD** (`$2.50`).
- **Payment:** prepaid by ABA KHQR. Flow: (1) the customer sends the order in Telegram, (2) the shop sends the ABA KHQR / payment details privately in the Telegram chat, (3) the customer pays and sends a payment screenshot in Telegram, (4) the shop ships. No QR code, account number or other payment details are published on the site.
- **Delivery policy:** free delivery to Phnom Penh and Kandal from $8, to other provinces from $10; a small fee below that. The cart and checkout calculate it from the province the customer picks.
- **Orders through Telegram:** the cart and checkout open `https://t.me/your_group?text=…` with the order pre-filled (shop name, items, quantities, prices, delivery, total, an ABA KHQR payment note asking for the payment screenshot, and the customer's name/phone/province/address if entered).
- **Pages:** home (`index.html`), products (`tienda.html`), product detail (`producto.html?id=…`), checkout (`checkout.html`), confirmation (`confirmacion.html`).
- Plain HTML, CSS and JavaScript. No framework, no build step, no external scripts. Works on any static host, including GitHub Pages (all links are relative).

## How to edit the shop

Almost everything lives in **`assets/js/data.js`**:

| What | Where in `data.js` |
|---|---|
| Shop name | `store.name` (set `store.namePlaceholder: false` to hide the "placeholder" badge) |
| Telegram link for orders | `store.telegram` (e.g. `"https://t.me/my_shop_group"`) |
| Facebook page | `store.facebook` (set `store.linksPlaceholder: false` to hide the "placeholder link" notes) |
| Free-delivery thresholds | `store.freeDelivery.local` (Phnom Penh & Kandal) and `store.freeDelivery.provinces` |
| Which provinces count as "local" | `store.localProvinces` (ids from the `provinces` list) |
| Delivery fee below the threshold | `store.shippingFee` |
| Default language | `store.defaultLang` (`"km"`, `"en"` or `"zh"`) |
| Products | `products` — each has `id`, `category`, `price` (USD number), `img`, and `name` / `short` / `specs` in `{ km, en, zh }` |
| Product categories | `categories` |
| FAQ | `faq` (`{local}`, `{provinces}`, `{fee}` are replaced with the delivery settings) |
| Province list | `provinces` |

**Adding a real product:** copy one product block, give it a unique `id` (letters, numbers, dashes), set the price, put the photo in `assets/img/` (keep it small, e.g. a 600×600 WebP under ~60 KB) and point `img` to it with a relative path like `"assets/img/my-product.webp"`. Remove `example: true` so the "Example" badge disappears. Delete the example products you don't need.

**Interface text** (buttons, headings, checkout labels, messages) is in `assets/js/i18n.js`, one block per language.

## Files

```
index.html, tienda.html, producto.html, checkout.html, confirmacion.html
assets/js/data.js     shop settings, products, FAQ, provinces  ← edit this
assets/js/i18n.js     interface text in km / en / zh
assets/js/app.js      cart, delivery calculation, language switch, Telegram order message
assets/css/styles.css styles
assets/img/           favicon and placeholder product images
```

To preview locally, serve the folder with any static server, e.g. `python3 -m http.server` and open http://localhost:8000/.

## ការណែនាំខ្លី (Khmer)

កែឈ្មោះហាង តំណ Telegram/Facebook តម្លៃដឹកជញ្ជូន និងផលិតផល នៅក្នុងឯកសារ `assets/js/data.js`។

## 简要说明（中文）

店名、Telegram/Facebook 链接、运费规则和商品都在 `assets/js/data.js` 中修改。界面文字在 `assets/js/i18n.js`。

## License

MIT — see [LICENSE](LICENSE). Original template © 2026 Kilian Vega.
