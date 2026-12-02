(function () {
  "use strict";

  const D = window.SHOP;
  const S = D.store;
  const I18N = window.SHOP_I18N;
  const byId = Object.fromEntries(D.products.map((p) => [p.id, p]));
  const LANGS = [["km", "ខ្មែរ"], ["en", "EN"], ["zh", "中文"]];

  // ---------- utilities ----------

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const fold = (s) => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const round2 = (n) => Math.round(n * 100) / 100;
  const fmt = (n) => "$" + round2(Number(n) || 0).toFixed(2); // USD, e.g. $2.50

  function store(key, value) {
    try {
      if (value === undefined) return JSON.parse(localStorage.getItem(key) || "null");
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) { /* storage blocked: the shop keeps working in memory */ }
    return null;
  }

  // ---------- language ----------

  let lang = store("shop-lang");
  if (!I18N[lang]) lang = I18N[S.defaultLang] ? S.defaultLang : "km"; // Khmer by default, whatever the browser language

  function t(key, vars) {
    let s = I18N[lang]?.[key] ?? I18N.en[key] ?? key;
    if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
    return s;
  }
  // Pick the current language from a { km, en, zh } object (falls back to English).
  const L = (o) => (o == null ? "" : typeof o === "string" ? o : o[lang] ?? o.en ?? Object.values(o)[0]);
  const shop = () => S.name;
  const pName = (p) => L(p.name);
  const provinceName = (id) => { const p = D.provinces.find((x) => x.id === id); return p ? L(p) : ""; };

  // ---------- links ----------

  function tgLink(text) {
    const base = S.telegram;
    return `${base}${base.includes("?") ? "&" : "?"}text=${encodeURIComponent(text)}`;
  }
  const phLink = () => (S.linksPlaceholder ? ` (${t("placeholderLink")})` : "");

  // Hand-drawn icons on a 24 grid, uniform stroke.
  const ICONS = {
    bolt: '<path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12L13 2Z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    close: '<path d="M18 6 6 18M6 6l12 12"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    truck: '<path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
    pay: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h4"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    box: '<path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5v-9Z"/><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9"/>',
    bag: '<path d="M5 8h14l-1 12.5H6L5 8Z"/><path d="M9 10V6.5a3 3 0 0 1 6 0V10"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.6 5.7 3.6 9s-1.1 6.3-3.6 9c-2.5-2.7-3.6-5.7-3.6-9S9.5 5.7 12 3Z"/>',
    telegram: '<path d="m21.5 4-19 7.4c-.8.3-.8 1.2 0 1.5l4.6 1.5 1.8 5.4c.2.7 1.1.9 1.6.4l2.6-2.4 4.7 3.5c.6.4 1.4.1 1.6-.6L22.9 5.3c.2-.9-.6-1.6-1.4-1.3Z"/><path d="m7.2 14.4 10.3-6.6-7.4 8"/>',
    facebook: '<path d="M15 3.5h-2.5A3.5 3.5 0 0 0 9 7v3H6.5v3.5H9v7h3.5v-7H15l.5-3.5h-3V7.5c0-.5.4-1 1-1H15V3.5Z"/>',
  };
  const icon = (name, cls = "") => `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[name]}</svg>`;
  const phBadge = (cls = "") => (S.namePlaceholder ? `<span class="ph-badge ${cls}">${esc(t("placeholder"))}</span>` : "");

  // ---------- customer (saved so the Telegram message can include it) ----------

  let customer = store("shop-customer") || {};
  function saveCustomer(patch) {
    customer = { ...customer, ...patch };
    store("shop-customer", customer);
  }

  // ---------- cart ----------

  let cart = store("shop-cart") || [];

  function lineInfo(line) {
    const p = byId[line.id];
    return p ? { name: pName(p), price: p.price, img: p.img, href: `producto.html?id=${encodeURIComponent(p.id)}` } : null;
  }

  // Delivery: Phnom Penh/Kandal use the `local` threshold, every other province the `provinces` one.
  function totals(province = customer.province) {
    const subtotal = round2(cart.reduce((s, l) => s + (lineInfo(l)?.price || 0) * l.qty, 0));
    const count = cart.reduce((s, l) => s + l.qty, 0);
    const known = !!D.provinces.find((p) => p.id === province);
    const local = known && S.localProvinces.includes(province);
    // Province not chosen yet: measure against the higher threshold, so "free" is never promised too early.
    const threshold = !known ? Math.max(S.freeDelivery.local, S.freeDelivery.provinces) : local ? S.freeDelivery.local : S.freeDelivery.provinces;
    const free = subtotal >= threshold;
    const shipping = count === 0 || free ? 0 : known ? S.shippingFee : null; // null = province not chosen yet
    return {
      subtotal, count, known, threshold, free, shipping,
      total: round2(subtotal + (shipping || 0)),
      charge: Math.min(1, subtotal / threshold),
      missing: round2(Math.max(0, threshold - subtotal)),
    };
  }

  function saveCart() {
    cart = cart.filter((l) => l.qty > 0 && lineInfo(l));
    store("shop-cart", cart);
    renderCharge();
    renderDrawer();
    window.dispatchEvent(new Event("shop:cart"));
  }

  function addToCart(id, qty = 1) {
    if (!byId[id]) return;
    const before = totals().free;
    const line = cart.find((l) => l.id === id);
    if (line) line.qty = Math.min(99, line.qty + qty);
    else cart.push({ id, qty });
    saveCart();
    jolt();
    const name = pName(byId[id]);
    announce(!before && totals().free ? t("addedFree", { name }) : t("added", { name }));
  }

  function setQty(id, qty) {
    const line = cart.find((l) => l.id === id);
    if (!line) return;
    line.qty = Math.max(0, Math.min(99, qty));
    saveCart();
  }

  function clearCart() {
    cart = [];
    saveCart();
  }

  // Pre-filled Telegram order message.
  function orderMessage(o) {
    const tt = o.totals;
    const c = o.customer || {};
    const out = [`${shop()}${o.id ? ` · ${t("msg.order")} ${o.id}` : ""}`, t("msg.hello")];
    o.lines.forEach((l) => {
      const name = byId[l.id] ? pName(byId[l.id]) : l.name;
      out.push(`• ${l.qty} × ${name} (${fmt(l.price)}) = ${fmt(l.price * l.qty)}`);
    });
    out.push("", `${t("subtotal")}: ${fmt(tt.subtotal)}`);
    out.push(`${t("shipping")}: ${tt.shipping === null ? t("shipping.tbd") : tt.shipping ? fmt(tt.shipping) : t("free")}`);
    out.push(`${t("total")}: ${fmt(tt.total)}`, t("msg.payment"));
    const who = [
      ["f.name", c.name], ["f.phone", c.phone], ["f.province", provinceName(c.province)], ["f.address", c.address], ["f.note", c.note],
    ].filter(([, v]) => v && String(v).trim());
    if (who.length) out.push("", ...who.map(([k, v]) => `${t(k)}: ${String(v).trim()}`));
    return out.join("\n");
  }

  const cartOrder = () => ({ lines: cart.map((l) => ({ id: l.id, qty: l.qty, price: lineInfo(l).price })), totals: totals(), customer });

  // ---------- battery: the cart charges toward free delivery ----------

  function batteryMarkup(cls = "") {
    return `<span class="battery ${cls}" aria-hidden="true"><span class="battery__cell"><span class="battery__fill"></span></span><span class="battery__cap"></span>${icon("bolt", "battery__bolt")}</span>`;
  }

  function chargeLabel(tt) {
    if (tt.free && tt.count) return t("cart.unlocked");
    if (!tt.known) return t("cart.pickProvince");
    return t("cart.missing", { amount: fmt(tt.missing) });
  }

  function renderCharge() {
    const tt = totals();
    document.documentElement.style.setProperty("--charge", tt.charge.toFixed(3));
    document.documentElement.toggleAttribute("data-charged", tt.free && tt.count > 0);
    $$("[data-charge-pct]").forEach((el) => (el.textContent = `${Math.round(tt.charge * 100)} %`));
    $$("[data-charge-short]").forEach((el) => (el.textContent = tt.free && tt.count ? t("cart.freeReady") : t("cart.toFree")));
    $$("[data-cart-count]").forEach((el) => { el.textContent = tt.count; el.hidden = tt.count === 0; });
    $$("[data-charge-label]").forEach((el) => (el.textContent = chargeLabel(tt)));
    const btn = $("#cart-button");
    if (btn) btn.setAttribute("aria-label", t("cart.aria", { n: tt.count }));
  }

  function jolt() {
    const btn = $("#cart-button");
    if (!btn) return;
    btn.classList.remove("is-jolted");
    void btn.offsetWidth;
    btn.classList.add("is-jolted");
  }

  // ---------- shared layout ----------

  function provinceOptions(selected) {
    return `<option value="">${esc(t("choose"))}</option>` +
      D.provinces.map((p) => `<option value="${p.id}"${p.id === selected ? " selected" : ""}>${esc(L(p))}</option>`).join("");
  }

  function langSwitch() {
    return `<div class="lang" role="group" aria-label="${esc(t("lang.label"))}">
      ${icon("globe", "lang__icon")}
      ${LANGS.map(([code, label]) => `<button type="button" class="lang__btn" data-lang="${code}" lang="${code}" aria-pressed="${code === lang}">${label}</button>`).join("")}
    </div>`;
  }

  function layout(page) {
    const nav = [
      ["index.html", "nav.home", "home"],
      ["tienda.html", "nav.shop", "shop"],
      ["index.html#delivery", "nav.delivery", "delivery"],
      ["index.html#faq", "nav.faq", "faq"],
    ];
    const topbar = $("#site-topbar");
    if (topbar) topbar.innerHTML = `<div class="topbar__inner">
        ${langSwitch()}
        <div class="topbar__links">
          <a class="icon-btn" href="${esc(tgLink(t("msg.question")))}" target="_blank" rel="noopener" aria-label="Telegram${esc(phLink())}" title="Telegram${esc(phLink())}">${icon("telegram")}</a>
          <a class="icon-btn" href="${esc(S.facebook)}" target="_blank" rel="noopener" aria-label="Facebook${esc(phLink())}" title="Facebook${esc(phLink())}">${icon("facebook")}</a>
        </div>
      </div>`;

    $("#site-header").innerHTML = `
      <div class="header__inner">
        <div class="brand">
          <a class="wordmark" href="index.html" aria-label="${esc(t("home.aria", { shop: shop() }))}">${icon("bag", "wordmark__icon")}<span>${esc(shop())}</span></a>
          ${phBadge()}
        </div>
        <nav class="nav" aria-label="${esc(t("nav.label"))}">
          ${nav.map(([href, key, k]) => `<a href="${href}" ${k === page ? 'aria-current="page"' : ""}>${esc(t(key))}</a>`).join("")}
        </nav>
        <div class="header__actions">
          <a class="icon-btn" href="tienda.html#buscar" aria-label="${esc(t("search.open"))}">${icon("search")}</a>
          <button class="charge-btn" id="cart-button" type="button" aria-haspopup="dialog" data-open-cart>
            ${batteryMarkup()}
            <span class="charge-btn__text"><span class="charge-btn__pct" data-charge-pct>0 %</span><small data-charge-short></small></span>
            <span class="charge-btn__count" data-cart-count hidden>0</span>
          </button>
        </div>
      </div>`;

    $("#site-footer").innerHTML = `
      <div class="footer__inner">
        <div class="footer__brand">
          <div class="brand">
            <a class="wordmark wordmark--lg" href="index.html">${icon("bag", "wordmark__icon")}<span>${esc(shop())}</span></a>
            ${phBadge()}
          </div>
          <p>${esc(t("footer.tagline"))}</p>
        </div>
        <nav class="footer__links" aria-label="${esc(t("footer.shop"))}">
          <a href="tienda.html">${esc(t("footer.all"))}</a>
          ${D.categories.map((c) => `<a href="tienda.html?cat=${c.id}">${esc(L(c.name))}</a>`).join("")}
        </nav>
        <nav class="footer__links" aria-label="${esc(t("footer.help"))}">
          <a href="index.html#delivery">${esc(t("nav.delivery"))}</a>
          <a href="index.html#faq">${esc(t("nav.faq"))}</a>
          <a href="${esc(tgLink(t("msg.question")))}" target="_blank" rel="noopener">Telegram${esc(phLink())}</a>
          <a href="${esc(S.facebook)}" target="_blank" rel="noopener">Facebook${esc(phLink())}</a>
        </nav>
      </div>
      <div class="signature">
        <p>© ${new Date().getFullYear()} ${esc(shop())}</p>
        <p class="signature__fine">${esc(t("footer.fine"))}</p>
      </div>`;

    if (!$("#cart-drawer")) {
      document.body.insertAdjacentHTML("beforeend", `
        <dialog class="drawer" id="cart-drawer" aria-labelledby="drawer-title">
          <div class="drawer__panel">
            <header class="drawer__head">
              <h2 id="drawer-title" data-i18n="cart.title"></h2>
              <button class="icon-btn" type="button" data-close-drawer data-i18n-aria="cart.close">${icon("close")}</button>
            </header>
            <div class="charge-meter" data-meter>
              <div class="charge-meter__track"><div class="charge-meter__fill"></div><span class="charge-meter__ticks"><i></i><i></i><i></i><i></i></span></div>
              <p class="charge-meter__label">${icon("truck")}<span data-charge-label></span></p>
              <label class="drawer__prov"><span data-i18n="cart.deliverTo"></span><select id="drawer-prov" autocomplete="address-level1"></select></label>
            </div>
            <div class="drawer__body" id="drawer-body"></div>
            <footer class="drawer__foot" id="drawer-foot"></footer>
          </div>
        </dialog>
        <div class="toast" id="toast" role="status" aria-live="polite"></div>`);

      const drawer = $("#cart-drawer");
      drawer.addEventListener("click", (e) => {
        if (e.target === drawer || e.target.closest("[data-close-drawer]")) drawer.close();
      });
      $("#drawer-prov").addEventListener("change", (e) => {
        saveCustomer({ province: e.target.value });
        renderCharge();
        renderDrawer();
        window.dispatchEvent(new Event("shop:cart"));
      });
    }
    $("#drawer-prov").innerHTML = provinceOptions(customer.province);
  }

  // Fill [data-i18n] text, attributes, links and the document title/language.
  function applyStatic() {
    document.documentElement.lang = lang;
    $$("[data-i18n]").forEach((el) => (el.textContent = t(el.dataset.i18n)));
    $$("[data-i18n-ph]").forEach((el) => el.setAttribute("placeholder", t(el.dataset.i18nPh)));
    $$("[data-i18n-aria]").forEach((el) => el.setAttribute("aria-label", t(el.dataset.i18nAria)));
    $$("[data-shop-name]").forEach((el) => (el.textContent = shop()));
    $$("[data-ph-badge]").forEach((el) => { el.textContent = t("placeholder"); el.hidden = !S.namePlaceholder; });
    $$("[data-ph-link]").forEach((el) => { el.textContent = `${t("placeholderLink")}: Telegram · Facebook`; el.hidden = !S.linksPlaceholder; });
    $$("[data-tg]").forEach((el) => (el.href = tgLink(t("msg.question"))));
    $$("[data-fb]").forEach((el) => (el.href = S.facebook));
    $$("[data-policy]").forEach((el) => (el.innerHTML = policyHTML()));
    const titleKey = document.body.dataset.title;
    if (titleKey) document.title = t(titleKey, { shop: shop() });
    $('meta[name="description"]')?.setAttribute("content", t("meta.desc"));
  }

  function policyHTML() {
    const local = fmt(S.freeDelivery.local), prov = fmt(S.freeDelivery.provinces);
    return `<ul class="policy" aria-label="${esc(t("policy.label"))}">
      <li class="policy__item">${icon("pay")}<div><strong>${esc(t("policy.pay"))}</strong><span>${esc(t("policy.pay.text"))}</span></div></li>
      <li class="policy__item">${icon("truck")}<div><strong>${esc(t("policy.local"))}</strong><span>${esc(t("policy.over", { amount: local }))}</span></div></li>
      <li class="policy__item">${icon("truck")}<div><strong>${esc(t("policy.prov"))}</strong><span>${esc(t("policy.over", { amount: prov }))}</span></div></li>
    </ul>
    <p class="policy__fee muted">${esc(t("policy.fee", { fee: fmt(S.shippingFee) }))}</p>`;
  }

  function openDrawer() {
    const d = $("#cart-drawer");
    if (d && !d.open) d.showModal();
  }

  function sumHTML(tt, cls = "") {
    const ship = tt.shipping === null ? `<span class="muted">${esc(t("shipping.tbd"))}</span>` : tt.shipping ? fmt(tt.shipping) : `<span class="free">${esc(t("free"))}</span>`;
    return `<dl class="sum ${cls}">
      <div><dt>${esc(t("subtotal"))}</dt><dd class="num">${fmt(tt.subtotal)}</dd></div>
      <div><dt>${esc(t("shipping"))}</dt><dd class="num">${ship}</dd></div>
      <div class="sum__total"><dt>${esc(t("total"))}</dt><dd class="num">${fmt(tt.total)}</dd></div>
    </dl>`;
  }

  function renderDrawer() {
    const body = $("#drawer-body");
    const foot = $("#drawer-foot");
    if (!body) return;
    const tt = totals();
    if (!cart.length) {
      body.innerHTML = `<div class="empty">${batteryMarkup("battery--xl")}<p class="empty__title">${esc(t("cart.empty.title"))}</p><p>${esc(t("cart.empty.text"))}</p><a class="btn btn--blue" href="tienda.html">${esc(t("goShop"))} ${icon("arrow")}</a></div>`;
      foot.innerHTML = "";
      return;
    }
    body.innerHTML = `<ul class="lines">${cart.map((l) => {
      const i = lineInfo(l);
      return `<li class="line">
        <a class="line__img" href="${i.href}"><img src="${esc(i.img)}" alt="" width="72" height="72"></a>
        <div class="line__info">
          <a class="line__name" href="${i.href}">${esc(i.name)}</a>
          <span class="line__price num">${fmt(i.price * l.qty)}</span>
          <div class="qty" role="group" aria-label="${esc(t("qty.label", { name: i.name }))}">
            <button type="button" data-qty="${esc(l.id)}" data-delta="-1" aria-label="${esc(t("qty.minus"))}">${icon(l.qty === 1 ? "trash" : "minus")}</button>
            <output class="num">${l.qty}</output>
            <button type="button" data-qty="${esc(l.id)}" data-delta="1" aria-label="${esc(t("qty.plus"))}" ${l.qty >= 99 ? "disabled" : ""}>${icon("plus")}</button>
          </div>
        </div>
      </li>`;
    }).join("")}</ul>`;

    foot.innerHTML = `${sumHTML(tt)}
      <a class="btn btn--blue btn--block" href="checkout.html">${esc(t("checkout.go"))} ${icon("arrow")}</a>
      <a class="btn btn--ghost btn--block" href="${esc(tgLink(orderMessage(cartOrder())))}" target="_blank" rel="noopener">${icon("telegram")} ${esc(t("sendTg"))}</a>`;
  }

  function announce(msg) {
    const el = $("#toast");
    if (!el) return;
    el.innerHTML = `${icon("check")}<span>${esc(msg)}</span><button type="button" class="toast__link" data-open-cart>${esc(t("viewCart"))}</button>`;
    el.classList.add("is-on");
    clearTimeout(announce.timer);
    announce.timer = setTimeout(() => el.classList.remove("is-on"), 3200);
  }

  // Global delegation: add, quantities, open cart, language.
  document.addEventListener("click", (e) => {
    const langBtn = e.target.closest("[data-lang]");
    if (langBtn) {
      setLang(langBtn.dataset.lang);
      $(`[data-lang="${lang}"]`)?.focus();
      return;
    }
    const add = e.target.closest("[data-add]");
    if (add) {
      e.preventDefault();
      const qtyInput = add.dataset.qtyFrom ? $(add.dataset.qtyFrom) : null;
      addToCart(add.dataset.add, qtyInput ? Number(qtyInput.value) || 1 : 1);
      if (add.hasAttribute("data-then-open")) openDrawer();
      return;
    }
    const q = e.target.closest("[data-qty]");
    if (q) {
      const line = cart.find((l) => l.id === q.dataset.qty);
      if (line) setQty(line.id, line.qty + Number(q.dataset.delta));
      return;
    }
    if (e.target.closest("[data-open-cart]")) {
      $("#toast")?.classList.remove("is-on");
      openDrawer();
    }
  });

  window.addEventListener("storage", (e) => {
    if (e.key === "shop-cart" || e.key === "shop-customer") {
      cart = store("shop-cart") || [];
      customer = store("shop-customer") || {};
      renderCharge();
      renderDrawer();
    }
  });

  // ---------- product pieces ----------

  const exampleTag = (p) => (p.example ? `<span class="tag tag--example">${esc(t("example"))}</span>` : "");

  function priceBlock(p, cls = "") {
    return `<p class="price ${cls}"><span class="price__now num">${fmt(p.price)}</span></p>`;
  }

  function tile(p) {
    const cat = D.categories.find((c) => c.id === p.category);
    const href = `producto.html?id=${encodeURIComponent(p.id)}`;
    return `<article class="tile">
      <a class="tile__media" href="${href}" tabindex="-1" aria-hidden="true">
        <img src="${esc(p.img)}" alt="" width="480" height="480" loading="lazy">
        ${exampleTag(p)}
      </a>
      <div class="tile__body">
        <h3 class="tile__name"><a href="${href}">${esc(pName(p))}</a></h3>
        ${cat ? `<p class="tile__meta">${esc(L(cat.name))}</p>` : ""}
        ${priceBlock(p)}
        <button class="btn btn--blue btn--sm tile__add" type="button" data-add="${esc(p.id)}" aria-label="${esc(t("addNamed", { name: pName(p) }))}">${icon("plus")} ${esc(t("add"))}</button>
      </div>
    </article>`;
  }

  // ---------- pages: init() runs once, render() runs again on language change ----------

  const pages = {
    home: {
      render() {
        $("#home-grid").innerHTML = D.products.map(tile).join("");
        const vars = { local: fmt(S.freeDelivery.local), provinces: fmt(S.freeDelivery.provinces), fee: fmt(S.shippingFee) };
        const fill = (s) => L(s).replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m);
        $("#faq-list").innerHTML = D.faq.map((f) => `<details class="faq"><summary>${esc(fill(f.q))}${icon("plus")}</summary><p>${esc(fill(f.a))}</p></details>`).join("");
      },
    },

    shop: {
      init() {
        const params = new URLSearchParams(location.search);
        this.state = { cat: params.get("cat") || "all", q: "", sort: "relevance" };
        const search = $("#buscar");
        $("#chips").addEventListener("click", (e) => {
          const b = e.target.closest("[data-cat]");
          if (!b) return;
          this.state.cat = b.dataset.cat;
          this.render();
        });
        search.addEventListener("input", () => { this.state.q = search.value; this.render(); });
        $("#sort").addEventListener("change", (e) => { this.state.sort = e.target.value; this.render(); });
        $("#shop-grid").addEventListener("click", (e) => {
          if (e.target.closest("#reset-search")) { search.value = ""; this.state.q = ""; this.state.cat = "all"; this.render(); search.focus(); }
        });
        if (location.hash === "#buscar") search.focus();
      },
      render() {
        const state = this.state;
        $("#chips").innerHTML = [{ id: "all", name: t("all") }, ...D.categories].map((c) =>
          `<button type="button" class="chip" data-cat="${c.id}" aria-pressed="${c.id === state.cat}">${esc(L(c.name))}</button>`).join("");
        const q = fold(state.q.trim());
        let list = D.products.filter((p) => (state.cat === "all" || p.category === state.cat) &&
          (!q || fold([p.name, p.short, ...p.specs].map((x) => Object.values(x).join(" ")).join(" ")).includes(q)));
        if (state.sort === "price-asc") list = list.slice().sort((a, b) => a.price - b.price);
        if (state.sort === "price-desc") list = list.slice().sort((a, b) => b.price - a.price);
        $("#shop-count").textContent = t("shop.count", { n: list.length });
        $("#shop-grid").innerHTML = list.length ? list.map(tile).join("") :
          `<div class="empty empty--wide"><p class="empty__title">${esc(t("noResults.title", { q: state.q }))}</p><p>${esc(t("noResults.text"))}</p><button class="btn btn--ghost" type="button" id="reset-search">${esc(t("showAll"))}</button></div>`;
        const url = new URL(location.href);
        if (state.cat === "all") url.searchParams.delete("cat"); else url.searchParams.set("cat", state.cat);
        history.replaceState(null, "", url);
      },
    },

    product: {
      render() {
        const p = byId[new URLSearchParams(location.search).get("id")] || D.products[0];
        const cat = D.categories.find((c) => c.id === p.category);
        document.title = `${pName(p)} · ${shop()}`;
        const related = D.products.filter((x) => x.id !== p.id).slice(0, 4);
        const qtySel = $("#pdp-qty")?.value || "1";
        $("#product").innerHTML = `
          <nav class="crumbs" aria-label="${esc(t("crumbs"))}"><a href="tienda.html">${esc(t("nav.shop"))}</a>${cat ? `<span aria-hidden="true">/</span><a href="tienda.html?cat=${cat.id}">${esc(L(cat.name))}</a>` : ""}</nav>
          <div class="pdp">
            <div class="gallery">
              <div class="gallery__main">
                <img src="${esc(p.img)}" alt="${esc(pName(p))}" width="1000" height="1000" fetchpriority="high">
                ${exampleTag(p)}
              </div>
            </div>
            <div class="pdp__info">
              <h1 class="pdp__name">${esc(pName(p))}</h1>
              ${p.example ? `<p class="example-note">${esc(t("example.note"))}</p>` : ""}
              ${priceBlock(p, "price--lg")}
              <p class="pdp__short">${esc(L(p.short))}</p>
              <div class="pdp__buy">
                <label class="qty-select"><span>${esc(t("qty"))}</span>
                  <select id="pdp-qty">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => `<option${String(n) === qtySel ? " selected" : ""}>${n}</option>`).join("")}</select>
                </label>
                <button class="btn btn--blue btn--lg" type="button" data-add="${esc(p.id)}" data-qty-from="#pdp-qty" data-then-open>${icon("plus")} ${esc(t("addToCart"))}</button>
              </div>
              <a class="btn btn--ghost btn--block" href="${esc(tgLink(`${shop()}\n${t("msg.ask", { name: pName(p), price: fmt(p.price) })}`))}" target="_blank" rel="noopener">${icon("telegram")} ${esc(t("askTg"))}</a>
              <ul class="perks">
                <li>${icon("pay")}<span><strong>${esc(t("policy.pay"))}</strong>${esc(t("policy.pay.text"))}</span></li>
                <li>${icon("truck")}<span><strong>${esc(t("perk.delivery"))}</strong><span data-charge-label></span></span></li>
              </ul>
              <h2 class="pdp__h">${esc(t("details"))}</h2>
              <ul class="specs">${p.specs.map((s) => `<li>${icon("check")}${esc(L(s))}</li>`).join("")}</ul>
            </div>
          </div>
          ${related.length ? `<section class="related" aria-labelledby="rel-h"><h2 id="rel-h" class="section__title section__title--sm">${esc(t("related"))}</h2><div class="grid">${related.map(tile).join("")}</div></section>` : ""}`;
        renderCharge();
      },
    },

    checkout: {
      init() {
        const form = $("#checkout-form");
        // Restore what the customer already typed (also used in the Telegram message).
        ["name", "phone", "address", "note"].forEach((k) => { if (customer[k]) form.elements[k].value = customer[k]; });

        form.addEventListener("input", (e) => {
          const el = e.target;
          if (el.name === "phone") el.value = el.value.replace(/[^\d+\s-]/g, "");
          if (el.name) saveCustomer({ [el.name]: el.value });
          if (el.closest(".field")?.classList.contains("has-error")) this.validate(el);
          if (!$(".has-error", form)) $("#form-status").textContent = "";
        });
        form.addEventListener("change", (e) => {
          if (e.target.name === "province") {
            saveCustomer({ province: e.target.value });
            $("#drawer-prov").value = e.target.value;
            renderCharge();
            renderDrawer();
            this.drawSummary();
          }
        });
        form.addEventListener("focusout", (e) => { if (e.target.matches("input, select") && e.target.value) this.validate(e.target); });
        window.addEventListener("shop:cart", () => {
          form.elements.province.value = customer.province || "";
          this.drawSummary();
        });

        form.addEventListener("submit", (e) => {
          e.preventDefault();
          const fields = ["name", "phone", "province", "address"].map((n) => form.elements[n]);
          const bad = fields.filter((f) => !this.validate(f));
          if (bad.length) {
            bad[0].focus();
            $("#form-status").textContent = t("err.summary", { n: bad.length });
            return;
          }
          $("#form-status").textContent = "";
          const data = Object.fromEntries(new FormData(form));
          saveCustomer(data);
          const order = {
            id: "SN-" + Date.now().toString(36).slice(-6).toUpperCase(),
            date: new Date().toISOString(),
            ...cartOrder(),
          };
          store("shop-order", order);
          const url = tgLink(orderMessage(order));
          $("#pay-label").textContent = t("sending");
          // Open Telegram in a new tab/app; this page moves on to the confirmation.
          const w = window.open(url, "_blank");
          form.dataset.sent = "1";
          clearCart();
          if (w) { try { w.opener = null; } catch (err) { /* ignore */ } location.href = `confirmacion.html?pedido=${order.id}`; }
          else location.href = url; // pop-up blocked: go straight to Telegram
        });
      },
      validate(el) {
        if (!el || !el.name) return true;
        const v = el.value.trim();
        const MSG = { name: "err.name", phone: "err.phone", province: "err.province", address: "err.address" };
        if (!(el.name in MSG)) return true;
        let ok = v.length > 0;
        if (el.name === "name") ok = v.length >= 2;
        if (el.name === "phone") ok = /^(\+?855|0)?[1-9]\d{7,8}$/.test(v.replace(/[\s-]/g, ""));
        if (el.name === "address") ok = v.length >= 4;
        const field = el.closest(".field");
        const err = field && $(".field__error", field);
        field?.classList.toggle("has-error", !ok);
        el.setAttribute("aria-invalid", String(!ok));
        if (err) err.textContent = ok ? "" : t(MSG[el.name]);
        return ok;
      },
      drawSummary() {
        const form = $("#checkout-form");
        if (!form || form.dataset.sent) return;
        if (!cart.length) {
          $("#checkout-main").innerHTML = `<div class="empty empty--wide">${batteryMarkup("battery--xl")}<p class="empty__title">${esc(t("checkout.empty"))}</p><p>${esc(t("cart.empty.text"))}</p><a class="btn btn--blue" href="tienda.html">${esc(t("goShop"))} ${icon("arrow")}</a></div>`;
          return;
        }
        const tt = totals();
        $("#summary").innerHTML = `
          <h2 class="summary__title">${esc(t("summary"))}</h2>
          <ul class="summary__lines">${cart.map((l) => { const i = lineInfo(l); return `<li><img src="${esc(i.img)}" alt="" width="48" height="48"><span>${esc(i.name)} <span class="muted num">× ${l.qty}</span></span><span class="num">${fmt(i.price * l.qty)}</span></li>`; }).join("")}</ul>
          ${sumHTML(tt, "sum--on-blue")}
          <p class="summary__charge">${icon("truck")}<span data-charge-label></span></p>
          <button type="button" class="summary__edit" data-open-cart>${esc(t("editCart"))}</button>`;
        renderCharge();
      },
      render() {
        const form = $("#checkout-form");
        if (!form) return;
        form.elements.province.innerHTML = provinceOptions(customer.province);
        $$(".field.has-error input, .field.has-error select", form).forEach((el) => this.validate(el));
        this.drawSummary();
      },
    },

    confirm: {
      render() {
        const o = store("shop-order");
        const main = $("#confirm");
        const wanted = new URLSearchParams(location.search).get("pedido");
        if (!o || (wanted && wanted !== o.id)) {
          main.innerHTML = `<div class="empty empty--wide"><p class="empty__title">${esc(t("notFound.title"))}</p><p>${esc(t("notFound.text"))}</p><a class="btn btn--blue" href="tienda.html">${esc(t("goShop"))} ${icon("arrow")}</a></div>`;
          return;
        }
        const c = o.customer || {};
        const firstName = String(c.name || "").trim().split(/\s+/)[0];
        main.innerHTML = `
          <div class="confirm__hero">
            ${batteryMarkup("battery--xl battery--full")}
            <h1 class="confirm__title">${esc(t("confirm.title", { name: firstName }))}</h1>
            <p class="confirm__id">${esc(t("confirm.sub", { id: o.id }))}</p>
          </div>
          <div class="confirm__actions">
            <a class="btn btn--blue btn--lg" href="${esc(tgLink(orderMessage(o)))}" target="_blank" rel="noopener">${icon("telegram")} ${esc(t("sendTg"))}</a>
            <a class="btn btn--ghost btn--lg" href="tienda.html">${esc(t("continue"))}</a>
          </div>
          <ol class="steps">
            <li class="is-done"><span>${icon("telegram")}</span><div><strong>${esc(t("confirm.s1"))}</strong><p>${esc(t("confirm.s1p"))}</p></div></li>
            <li><span>${icon("telegram")}</span><div><strong>${esc(t("confirm.s2"))}</strong><p>${esc(t("confirm.s2p", { phone: c.phone || "" }))}</p></div></li>
            <li><span>${icon("pay")}</span><div><strong>${esc(t("confirm.s3"))}</strong><p>${esc(t("confirm.s3p", { total: fmt(o.totals.total) }))}</p></div></li>
            <li><span>${icon("truck")}</span><div><strong>${esc(t("confirm.s4"))}</strong><p>${esc(t("confirm.s4p"))}</p></div></li>
          </ol>
          <div class="confirm__grid">
            <section class="confirm__box" aria-labelledby="c-items">
              <h2 id="c-items">${esc(t("confirm.items"))}</h2>
              <ul class="summary__lines">${o.lines.map((l) => `<li><span>${esc(byId[l.id] ? pName(byId[l.id]) : l.name)} <span class="muted num">× ${l.qty}</span></span><span class="num">${fmt(l.price * l.qty)}</span></li>`).join("")}</ul>
              ${sumHTML(o.totals)}
            </section>
            <section class="confirm__box" aria-labelledby="c-ship">
              <h2 id="c-ship">${esc(t("confirm.delivery"))}</h2>
              <p>${esc(c.name)}<br>${esc(c.phone)}<br>${esc(c.address)}<br>${esc(provinceName(c.province))}</p>
              <h2>${esc(t("confirm.payment"))}</h2>
              <p>${esc(t("policy.pay"))}<br><span class="muted">${esc(t("checkout.pay"))}</span></p>
            </section>
          </div>`;
      },
    },
  };

  // ---------- boot ----------

  const page = document.body.dataset.page;

  function renderAll() {
    layout(page);
    applyStatic();
    renderCharge();
    renderDrawer();
    pages[page]?.render?.();
  }

  function setLang(next) {
    if (!I18N[next] || next === lang) return;
    lang = next;
    store("shop-lang", lang);
    renderAll();
  }

  // The script is `defer`: the DOM is ready when it runs.
  layout(page);
  applyStatic();
  pages[page]?.init?.();
  renderCharge();
  renderDrawer();
  pages[page]?.render?.();
  requestAnimationFrame(() => document.documentElement.classList.add("is-ready"));
})();
