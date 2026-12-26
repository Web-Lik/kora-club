// KORA CLUB — logique du site de démonstration
// Tout le contenu (produits, tailles, FAQ, téléphone) vient de settings.js
(function () {
  "use strict";

  var CFG = window.KORA_CONFIG;
  var html = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  var gsapLib = window.gsap || null;
  var STLib = window.ScrollTrigger || null;
  var ICO_ARROW = '<svg class="ico-arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 3l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2"/></svg>';

  /* ---------- langue ---------- */
  var STORAGE_LANG = "koraclub-lang";
  var lang = "fr";
  try { lang = localStorage.getItem(STORAGE_LANG) || "fr"; } catch (e) {}
  if (lang !== "ar") lang = "fr";
  function t(o) { return o ? (o[lang] != null ? o[lang] : o.fr) : ""; }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ---------- couleurs de settings.js -> variables CSS ---------- */
  (function applyColors() {
    var c = CFG.colors || {};
    var map = { ink: "--ink", ink2: "--ink-2", lime: "--lime", limeDeep: "--lime-deep", cream: "--cream", paper: "--paper" };
    Object.keys(map).forEach(function (k) { if (c[k]) html.style.setProperty(map[k], c[k]); });
  })();

  /* ---------- petits textes d'interface ---------- */
  var UI = {
    add: { fr: "Ajouter", ar: "زيد" },
    added: { fr: "Ajouté au panier", ar: "تزاد للسلة" },
    empty: { fr: "Ton panier est vide. Choisis un article dans la boutique.", ar: "السلة خاوية. ختار شي حاجة من المتجر." },
    size: { fr: "Taille", ar: "المقاس" },
    kid: { fr: "enfant", ar: "درّي" },
    adult: { fr: "adulte", ar: "كبير" },
    dh: { fr: "DH", ar: "درهم" },
    printLabel: { fr: "Floquage", ar: "طباعة" },
    look: { fr: "Voir les modèles", ar: "شوف الموديلات" },
    view: { fr: "Voir", ar: "شوف" },
    note: { fr: "Paiement à la livraison partout au Maroc.", ar: "الخلاص عند التوصيل فجميع المدن." },
    needPrint: { fr: "Écris d'abord un nom ou un numéro.", ar: "كتب سميّة ولا رقم قبل." },
    finderAsk: { fr: "Entre une hauteur en cm (80 à 220).", ar: "دخّل الطول بالصنتيمتر (80 حتى 220)." },
    finderFor: { fr: "pour", ar: "لـ" },
    modelSize: { fr: "Taille", ar: "المقاس" },
    langToFr: { fr: "Passer en français" },
    langToAr: { ar: "التحويل إلى العربية" },
    menuOpen: { fr: "Ouvrir le menu", ar: "فتح القائمة" },
    menuClose: { fr: "Fermer le menu", ar: "إغلاق القائمة" }
  };

  /* ---------- liens config ---------- */
  function waLink(text) {
    return "https://wa.me/" + CFG.contact.whatsappIntl + "?text=" + encodeURIComponent(text);
  }
  function agencyLink() {
    var msg = lang === "ar"
      ? "السلام، شفت موقع KORA CLUB التجريبي وبغيت موقع بحال هادا."
      : "Bonjour Web Lik, j'ai vu le site démo KORA CLUB et je veux un site comme ça.";
    return "https://wa.me/" + CFG.contact.agencyIntl + "?text=" + encodeURIComponent(msg);
  }

  /* ---------- prix ---------- */
  function isKid(size) { return CFG.sizes.kid.indexOf(String(size)) !== -1; }
  function priceFor(p, size) {
    if (p.priceKid && isKid(size)) return p.priceKid;
    return p.price;
  }
  function dh(n) { return n + " " + t(UI.dh); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ---------- références DOM principales ---------- */
  var grid = $("#grid");
  var pmodal = $("#pmodal"), pmClose = $("#pmClose");
  var pmPanel = pmodal ? pmodal.querySelector(".pmodal__panel") : null;
  var pmBackdrop = pmodal ? pmodal.querySelector(".pmodal__backdrop") : null;
  var pmModels = $("#pmModels"), pmImg = $("#pmImg"), pmControl = $("#pmControl");
  var pmRange = $("#pmRange"), pmTicks = $("#pmTicks"), pmAge = $("#pmAge"), pmSize = $("#pmSize");
  var pmName = $("#pmName"), pmMeta = $("#pmMeta"), pmPrice = $("#pmPrice");
  var pmSizeSel = $("#pmSizeSel"), pmAdd = $("#pmAdd"), pmNote = $("#pmNote");
  var pvName = $("#pvName"), pvNumber = $("#pvNumber");
  var pvNameText = $("#pvNameText"), pvNumText = $("#pvNumText"), pvBrand = $("#pvBrand");
  var pvAdd = $("#pvAdd");
  var finderCm = $("#finderCm"), finderSize = $("#finderSize"), finderNote = $("#finderNote");
  var cartEl = $("#cart"), overlay = $("#cartOverlay");
  var cartBtn = $("#cartBtn"), cartClose = $("#cartClose"), cartClear = $("#cartClear");
  var toastEl = $("#toast"), toastTimer = null;
  var langBtn = $("#lang"), head = $("#siteHead");
  var menuBtn = $("#menuBtn"), mobileNav = $("#mobileNav");
  var metaDesc = $("#metaDesc");

  /* =========================================================
     BOUTIQUE
     ========================================================= */
  var currentCat = "all";

  function sizeOptions(p) {
    var kind = p.kind || "adult";
    if (kind === "both") return CFG.sizes.kid.concat(CFG.sizes.adult);
    if (kind === "kid") return CFG.sizes.kid.slice();
    if (kind === "shoes") return CFG.sizes.shoes.slice();
    if (kind === "one") return CFG.sizes.one.slice();
    return CFG.sizes.adult.slice();
  }

  function priceHtml(p) {
    var main = '<span class="price-main">' + p.price + " <small>" + t(UI.dh) + "</small></span>";
    if (p.priceKid) {
      return main + '<span class="price-kid">' + p.priceKid + " <small>" + t(UI.dh) + "</small> " + t(UI.kid) + "</span>";
    }
    return main;
  }

  function renderProducts() {
    if (!grid) return;
    grid.innerHTML = CFG.products.map(function (p) {
      var opts = sizeOptions(p).map(function (s) { return '<option value="' + esc(s) + '">' + esc(s) + "</option>"; }).join("");
      var kind = p.kind || "adult";
      var sizeLabelTxt = kind === "kid" ? t(UI.size) + " (" + t(UI.kid) + ")" : t(UI.size);
      var tag = p.tag ? '<span class="tag">' + esc(t(p.tag)) + "</span>" : "";
      var lookTxt = t(p.hasModels ? UI.look : UI.view);
      var ariaOpen = t(p.name) + " — " + lookTxt;
      return (
        '<article class="product' + (p.wide ? " product--wide" : "") + '" data-id="' + esc(p.id) + '" data-cat="' + esc((p.cats || []).join(" ")) + '">' +
          '<button class="product__media' + (p.ball ? " product__media--ball" : "") + '" type="button" data-open="' + esc(p.id) + '" aria-label="' + esc(ariaOpen) + '">' +
            '<img src="' + esc(p.img) + '" alt="' + esc(t(p.name)) + '" loading="lazy" width="800" height="800">' +
            tag +
            '<span class="product__look">' + esc(lookTxt) + ICO_ARROW + "</span>" +
          "</button>" +
          '<div class="product__body">' +
            "<h3>" + esc(t(p.name)) + "</h3>" +
            '<p class="product__meta">' + esc(t(p.meta)) + "</p>" +
            '<p class="product__price">' + priceHtml(p) + "</p>" +
            '<div class="product__row">' +
              '<label class="sr-only" for="size-' + esc(p.id) + '">' + esc(t(UI.size) + " — " + t(p.name)) + "</label>" +
              '<select class="product__size" id="size-' + esc(p.id) + '" data-size="' + esc(p.id) + '">' + opts + "</select>" +
              '<button class="btn btn--lime btn--sm product__add" type="button" data-add="' + esc(p.id) + '">' + esc(t(UI.add)) + "</button>" +
            "</div>" +
          "</div>" +
        "</article>"
      );
    }).join("");
  }

  function applyFilter(cat) {
    currentCat = cat;
    $$(".grid-products .product").forEach(function (el) {
      var cats = (el.getAttribute("data-cat") || "").split(" ");
      el.hidden = !(cat === "all" || cats.indexOf(cat) !== -1);
    });
    $$(".tab").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-cat") === cat ? "true" : "false"); });
  }

  if (grid) {
    grid.addEventListener("click", function (e) {
      var add = e.target.closest("[data-add]");
      if (add) {
        var id = add.getAttribute("data-add");
        var sel = grid.querySelector('select[data-size="' + id + '"]');
        addToCart(id, sel ? sel.value : "");
        return;
      }
      var open = e.target.closest("[data-open]");
      if (open) { openProduct(open.getAttribute("data-open")); return; }
      if (e.target.closest("select, option, label")) return;
      var card = e.target.closest(".product");
      if (card) openProduct(card.getAttribute("data-id"));
    });
  }

  $$(".tab").forEach(function (b) {
    b.addEventListener("click", function () {
      if (b.getAttribute("aria-pressed") === "true") return;
      applyFilter(b.getAttribute("data-cat"));
      animateFilter();
    });
  });

  /* =========================================================
     POPUP PRODUIT + MODÈLES QUI GRANDISSENT
     ========================================================= */
  var pmProduct = null;
  var pmModelImgs = [];
  var pmLastFocus = null;

  function pmIsOpen() { return !!(pmodal && !pmodal.hidden); }

  function pmPriceHtml() {
    if (!pmProduct) return "";
    var size = pmSizeSel ? pmSizeSel.value : "";
    if (pmProduct.priceKid) {
      var kid = isKid(size);
      return (kid ? pmProduct.priceKid : pmProduct.price) + " " + t(UI.dh) + " <span>" + t(kid ? UI.kid : UI.adult) + "</span>";
    }
    return pmProduct.price + " " + t(UI.dh);
  }

  // Affiche le modèle de l'âge le plus proche (un seul modèle visible, pas de fondu fantôme)
  function updateModelSlider() {
    var list = CFG.models || [];
    if (!list.length || !pmRange) return;
    var v = parseFloat(pmRange.value);
    if (isNaN(v)) v = 0;
    var idx = clamp(Math.round(v), 0, list.length - 1);
    pmModelImgs.forEach(function (img, i) {
      img.style.opacity = i === idx ? "1" : "0";
    });
    var ar = lang === "ar";
    var m = list[idx];
    if (pmAge) pmAge.textContent = ar ? m.age.ar : m.age.fr;
    if (pmSize) pmSize.innerHTML = esc(t(UI.modelSize)) + ' <bdi dir="ltr">' + esc(m.size) + " · " + esc(m.cm) + "</bdi>";
    if (pmTicks) {
      Array.prototype.forEach.call(pmTicks.children, function (el, i) {
        el.classList.toggle("is-on", i === idx);
      });
    }
    pmRange.style.setProperty("--fill", clamp((v / (list.length - 1)) * 100, 0, 100) + "%");
    pmRange.setAttribute("aria-valuetext", (ar ? m.age.ar : m.age.fr) + ", " + m.cm);
    // propose la taille du modèle affiché
    if (pmSizeSel && pmSizeSel.querySelector('option[value="' + m.size + '"]')) {
      pmSizeSel.value = m.size;
      if (pmPrice) pmPrice.innerHTML = pmPriceHtml();
    }
  }

  // Image du modèle selon le maillot choisi : jamais un modèle vert sur le maillot noir
  function pmModelSrc(m) {
    var away = pmProduct && pmProduct.id === "jersey-away";
    if (!away) return m.img || m.imgAway;
    return m.imgAway || "assets/jersey-away.webp";
  }

  function renderPmSlider() {
    if (!pmModels || !pmRange) return;
    var list = CFG.models || [];
    pmModels.innerHTML = list.map(function (m) {
      return '<img class="pmodal__model" src="' + esc(pmModelSrc(m)) + '" alt="" width="640" height="800" decoding="async">';
    }).join("");
    pmModelImgs = $$(".pmodal__model", pmModels);
    pmRange.min = "0";
    pmRange.max = String(Math.max(0, list.length - 1));
    if (pmTicks) {
      pmTicks.innerHTML = list.map(function (m) {
        return "<span>" + esc(m.size) + "</span>";
      }).join("");
    }
  }

  function openProduct(id, silent) {
    var p = findProduct(id);
    if (!p || !pmodal) return;
    var wasOpen = pmIsOpen();
    if (!wasOpen) pmLastFocus = document.activeElement;
    pmProduct = p;
    if (pmName) pmName.textContent = t(p.name);
    if (pmMeta) pmMeta.textContent = t(p.meta);
    if (pmSizeSel) {
      pmSizeSel.innerHTML = sizeOptions(p).map(function (s) { return '<option value="' + esc(s) + '">' + esc(s) + "</option>"; }).join("");
    }
    var withModels = !!p.hasModels && (CFG.models || []).length > 0;
    if (pmImg) {
      pmImg.hidden = withModels;
      pmImg.src = withModels ? "" : p.img;
      pmImg.alt = t(p.name);
      pmImg.className = "pmodal__img" + (p.ball ? " pmodal__img--ball" : "");
    }
    if (pmModels) pmModels.hidden = !withModels;
    if (pmControl) pmControl.hidden = !withModels;
    if (withModels) {
      renderPmSlider();
      if (pmRange) pmRange.value = "1";
      updateModelSlider();
    }
    if (pmPrice) pmPrice.innerHTML = pmPriceHtml();
    if (pmNote) pmNote.textContent = p.canPrint ? t(CFG.printing.text) : t(UI.note);
    pmodal.hidden = false;
    closeMenu();
    document.body.style.overflow = "hidden";
    if (!silent && !wasOpen) {
      animateModalIn();
      if (pmClose) { try { pmClose.focus({ preventScroll: true }); } catch (e) { pmClose.focus(); } }
    }
  }

  function closeProduct() {
    if (!pmIsOpen()) return;
    pmodal.hidden = true;
    pmProduct = null;
    if (!isMenuOpen() && !(cartEl && cartEl.classList.contains("is-open"))) document.body.style.overflow = "";
    if (pmLastFocus && document.contains(pmLastFocus)) { try { pmLastFocus.focus(); } catch (e) {} }
    pmLastFocus = null;
  }

  if (pmRange) pmRange.addEventListener("input", updateModelSlider);
  if (pmClose) pmClose.addEventListener("click", closeProduct);
  if (pmodal) {
    pmodal.addEventListener("click", function (e) {
      if (e.target.closest("[data-pmclose]")) closeProduct();
    });
    pmodal.addEventListener("keydown", function (e) {
      if (e.key !== "Tab" || !pmIsOpen()) return;
      var f = $$('button, [href], select, input, textarea, [tabindex]:not([tabindex="-1"])', pmodal).filter(function (el) {
        return !el.hidden && !el.disabled && el.offsetParent !== null;
      });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }
  if (pmSizeSel) pmSizeSel.addEventListener("change", function () { if (pmPrice) pmPrice.innerHTML = pmPriceHtml(); });
  if (pmAdd) pmAdd.addEventListener("click", function () {
    if (!pmProduct) return;
    addToCart(pmProduct.id, pmSizeSel ? pmSizeSel.value : "");
    closeProduct();
    openCart();
  });

  /* =========================================================
     APERÇU MAILLOT FLOQUÉ
     ========================================================= */
  function cleanName(v) { return String(v || "").toUpperCase().replace(/[^A-Z0-9 .\-]/g, "").slice(0, CFG.printing.maxName || 10); }
  function cleanNum(v) { return String(v || "").replace(/[^0-9]/g, "").slice(0, 2); }
  function updatePreview() {
    if (!pvNameText) return;
    var name = cleanName(pvName && pvName.value);
    var num = cleanNum(pvNumber && pvNumber.value);
    if (pvBrand) pvBrand.textContent = CFG.brand.name;
    pvNameText.textContent = name || (lang === "ar" ? "سميتك" : "TON NOM");
    pvNameText.setAttribute("opacity", name ? "1" : ".28");
    pvNameText.setAttribute("font-size", name.length > 7 ? "30" : "40");
    pvNumText.textContent = num || "10";
    pvNumText.setAttribute("opacity", num ? "1" : ".28");
  }
  if (pvName) pvName.addEventListener("input", updatePreview);
  if (pvNumber) pvNumber.addEventListener("input", function () { updatePreview(); animatePrint(); });
  if (pvAdd) pvAdd.addEventListener("click", function () {
    var name = cleanName(pvName.value);
    var num = cleanNum(pvNumber.value);
    if (!name && !num) { toast(t(UI.needPrint)); return; }
    cart.push({ id: "__print__", name: name, num: num, qty: 1 });
    saveCart(); renderCart(); toast(t(UI.added));
    openCart();
  });

  /* =========================================================
     GUIDE DES TAILLES + CHERCHEUR DE TAILLE
     ========================================================= */
  function renderSizeTable() {
    var box = $("#sizeTable");
    if (!box) return;
    var head = '<div class="size-table__head" role="row">' +
      '<span role="columnheader">' + (lang === "ar" ? "العمر" : "Âge") + "</span>" +
      '<span role="columnheader">' + (lang === "ar" ? "المقاس" : "Taille") + "</span>" +
      '<span role="columnheader">' + (lang === "ar" ? "الطول" : "Stature") + "</span></div>";
    box.innerHTML = head + CFG.sizeChart.map(function (r) {
      return '<div class="size-table__row' + (r.adult ? " size-table__row--adult" : "") + '" role="row">' +
        '<span role="cell">' + esc(t(r.age)) + "</span>" +
        '<span role="cell">' + esc(r.size) + "</span>" +
        '<span role="cell"><bdi dir="ltr">' + esc(r.cm) + "</bdi></span></div>";
    }).join("");
  }

  function runFinder(animate) {
    if (!finderCm) return;
    var v = parseFloat(finderCm.value);
    if (isNaN(v) || v < 80 || v > 220) {
      finderSize.textContent = "—";
      finderNote.textContent = finderCm.value === "" ? "" : t(UI.finderAsk);
      return;
    }
    var row = CFG.sizeFinder.filter(function (r) { return v <= r.max; })[0] || CFG.sizeFinder[CFG.sizeFinder.length - 1];
    finderSize.textContent = row.size;
    finderNote.innerHTML = esc(t(UI.finderFor)) + ' <bdi dir="ltr">' + v + " cm</bdi> · " + esc(t(row.label));
    if (animate) animateFinder();
  }
  if (finderCm) finderCm.addEventListener("input", function () { runFinder(true); });

  /* =========================================================
     FAQ
     ========================================================= */
  function renderFaq() {
    var box = $("#faqList");
    if (!box) return;
    box.innerHTML = CFG.faq.map(function (f) {
      return '<details class="faq__item"><summary><span>' + esc(t(f.q)) + '</span><span class="faq__icon" aria-hidden="true"></span></summary><p class="faq__a">' + esc(t(f.a)) + "</p></details>";
    }).join("");
  }

  /* =========================================================
     PANIER
     ========================================================= */
  var STORAGE_CART = "koraclub-cart";
  var cart = [];
  try { cart = JSON.parse(localStorage.getItem(STORAGE_CART) || "[]") || []; } catch (e) { cart = []; }

  function saveCart() {
    try { localStorage.setItem(STORAGE_CART, JSON.stringify(cart)); } catch (e) {}
  }
  function findProduct(id) {
    for (var i = 0; i < CFG.products.length; i++) if (CFG.products[i].id === id) return CFG.products[i];
    return null;
  }
  function addToCart(id, size) {
    var p = findProduct(id);
    if (!p) return;
    for (var i = 0; i < cart.length; i++) {
      if (cart[i].id === id && cart[i].size === size) { cart[i].qty += 1; saveCart(); renderCart(); toast(t(UI.added)); return; }
    }
    cart.push({ id: id, size: size, qty: 1 });
    saveCart(); renderCart(); toast(t(UI.added));
  }
  function lineLabel(it) {
    if (it.id === "__print__") {
      var parts = [];
      if (it.name) parts.push(it.name);
      if (it.num) parts.push(it.num);
      return t(UI.printLabel) + " " + parts.join(" ");
    }
    var p = findProduct(it.id);
    return p ? t(p.name) : it.id;
  }
  function linePrice(it) {
    if (it.id === "__print__") return CFG.printing.price;
    var p = findProduct(it.id);
    return p ? priceFor(p, it.size) : 0;
  }
  function lineSize(it) {
    if (it.id === "__print__") return "";
    var p = findProduct(it.id);
    if (!it.size || (p && p.kind === "one")) return "";
    return t(UI.size) + " " + it.size;
  }
  function lineImg(it) {
    if (it.id === "__print__") return CFG.products[0].img;
    var p = findProduct(it.id);
    return p ? p.img : "";
  }
  function cartTotal() { return cart.reduce(function (s, it) { return s + linePrice(it) * it.qty; }, 0); }
  function cartCount() { return cart.reduce(function (s, it) { return s + it.qty; }, 0); }

  function renderCart() {
    var box = $("#cartItems");
    var count = $("#cartCount");
    var totalEl = $("#cartTotal");
    if (count) count.textContent = String(cartCount());
    if (totalEl) totalEl.textContent = dh(cartTotal());
    if (box) {
      if (!cart.length) {
        box.innerHTML = '<p class="cart__empty">' + esc(t(UI.empty)) + "</p>";
      } else {
        box.innerHTML = cart.map(function (it, i) {
          var meta = [lineSize(it)].filter(Boolean).join(" · ");
          return '<div class="cart-item">' +
            '<div class="cart-item__img"><img src="' + esc(lineImg(it)) + '" alt=""></div>' +
            "<div>" +
              '<p class="cart-item__name">' + esc(lineLabel(it)) + "</p>" +
              '<p class="cart-item__meta">' + esc(meta || " ") + "</p>" +
              '<div class="cart-item__qty">' +
                '<button type="button" data-qty="-1" data-i="' + i + '" aria-label="−">−</button>' +
                "<span>" + it.qty + "</span>" +
                '<button type="button" data-qty="1" data-i="' + i + '" aria-label="+">+</button>' +
              "</div>" +
            "</div>" +
            '<div class="cart-item__right">' +
              '<span class="cart-item__price">' + esc(dh(linePrice(it) * it.qty)) + "</span>" +
              '<button type="button" class="cart-item__rm" data-rm="' + i + '">' + esc(t(UI.remove)) + "</button>" +
            "</div>" +
          "</div>";
        }).join("");
      }
    }
    renderWa();
  }

  var cartItemsBox = $("#cartItems");
  if (cartItemsBox) {
    cartItemsBox.addEventListener("click", function (e) {
      var q = e.target.closest("[data-qty]");
      var rm = e.target.closest("[data-rm]");
      if (q) {
        var i = parseInt(q.getAttribute("data-i"), 10);
        cart[i].qty += parseInt(q.getAttribute("data-qty"), 10);
        if (cart[i].qty <= 0) cart.splice(i, 1);
        saveCart(); renderCart();
      } else if (rm) {
        cart.splice(parseInt(rm.getAttribute("data-rm"), 10), 1);
        saveCart(); renderCart();
      }
    });
  }

  /* ---------- tiroir panier ---------- */
  function cartIsOpen() { return !!(cartEl && cartEl.classList.contains("is-open")); }
  function openCart() {
    if (!cartEl) return;
    closeMenu();
    cartEl.inert = false;
    cartEl.classList.add("is-open");
    cartEl.setAttribute("aria-hidden", "false");
    if (overlay) overlay.hidden = false;
    document.body.style.overflow = "hidden";
  }
  function closeCart() {
    if (!cartEl) return;
    cartEl.classList.remove("is-open");
    cartEl.setAttribute("aria-hidden", "true");
    cartEl.inert = true;
    if (overlay) overlay.hidden = true;
    if (!isMenuOpen() && !pmIsOpen()) document.body.style.overflow = "";
  }
  if (cartEl) cartEl.inert = true;
  if (cartBtn) cartBtn.addEventListener("click", openCart);
  if (cartClose) cartClose.addEventListener("click", closeCart);
  if (overlay) overlay.addEventListener("click", closeCart);
  if (cartClear) cartClear.addEventListener("click", function () { cart = []; saveCart(); renderCart(); });

  /* ---------- menu mobile ---------- */
  function isMenuOpen() { return !!(mobileNav && !mobileNav.hidden); }
  function closeMenu() {
    if (!isMenuOpen()) return;
    mobileNav.hidden = true;
    if (menuBtn) {
      menuBtn.classList.remove("is-open");
      menuBtn.setAttribute("aria-expanded", "false");
      menuBtn.setAttribute("aria-label", t(UI.menuOpen));
    }
    if (!cartIsOpen() && !pmIsOpen()) document.body.style.overflow = "";
  }
  function openMenu() {
    if (!mobileNav || !menuBtn) return;
    if (cartIsOpen()) closeCart();
    if (pmIsOpen()) closeProduct();
    mobileNav.hidden = false;
    menuBtn.classList.add("is-open");
    menuBtn.setAttribute("aria-expanded", "true");
    menuBtn.setAttribute("aria-label", t(UI.menuClose));
    document.body.style.overflow = "hidden";
  }
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener("click", function () { if (isMenuOpen()) closeMenu(); else openMenu(); });
    $$("a", mobileNav).forEach(function (a) { a.addEventListener("click", closeMenu); });
  }
  window.addEventListener("resize", function () { if (window.innerWidth > 1080) closeMenu(); });

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (isMenuOpen()) closeMenu();
    if (cartIsOpen()) closeCart();
    if (pmIsOpen()) closeProduct();
  });

  var agencyEl = $("#agencyBtn"), contactSec = $("#contact");
  function updateAgency() {
    if (!agencyEl) return;
    var doc = document.documentElement;
    var nearBottom = (window.scrollY + window.innerHeight) >= (doc.scrollHeight - 150);
    var contactInView = !!(contactSec && contactSec.getBoundingClientRect().top < window.innerHeight - 60);
    agencyEl.classList.toggle("is-visible", window.scrollY > 380 && !nearBottom && !contactInView);
  }
  if (head || agencyEl) {
    var onScroll = function () {
      if (head) head.classList.toggle("is-scrolled", window.scrollY > 8);
      updateAgency();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", updateAgency);
    onScroll();
  }

  /* =========================================================
     MESSAGE WHATSAPP
     ========================================================= */
  function waMessage(sample) {
    var list = cart;
    var total = cartTotal();
    if (sample || !list.length) {
      var p = CFG.products[0];
      list = [{ id: p.id, size: "M", qty: 1 }];
      total = priceFor(p, "M");
      sample = true;
    }
    var lines = [];
    if (lang === "ar") {
      lines.push("السلام، بغيت نطلب من \u2066KORA CLUB:\u2069");
      list.forEach(function (it) {
        var bits = [it.qty + " × " + lineLabel(it)];
        if (lineSize(it)) bits.push("(" + lineSize(it) + ")");
        bits.push("— " + dh(linePrice(it) * it.qty));
        lines.push("• " + bits.join(" "));
      });
      lines.push("المجموع: " + dh(total));
      if (sample) lines.push("(هاد الرسالة مثال، بدّل الكيت باللي بغيت)");
      else lines.push("الخلاص عند التوصيل.");
    } else {
      lines.push("Bonjour KORA CLUB, je veux commander :");
      list.forEach(function (it) {
        var bits = [it.qty + " × " + lineLabel(it)];
        if (lineSize(it)) bits.push("(" + lineSize(it) + ")");
        bits.push("— " + dh(linePrice(it) * it.qty));
        lines.push("• " + bits.join(" "));
      });
      lines.push("Total : " + dh(total));
      if (sample) lines.push("(Ce message est un exemple, remplace par ce que tu veux.)");
      else lines.push("Je paie à la livraison.");
    }
    return lines.join("\n");
  }

  function renderWa() {
    var bubble = $("#waPreview"), send = $("#waSend"), cartWa = $("#cartWa");
    var msg = waMessage(cart.length === 0);
    if (bubble) bubble.textContent = msg;
    if (send) send.href = waLink(msg);
    if (cartWa) cartWa.href = waLink(waMessage(false));
  }

  /* =========================================================
     TOAST
     ========================================================= */
  function toast(text) {
    if (!toastEl) return;
    toastEl.textContent = text;
    toastEl.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("is-on"); }, 1900);
  }

  /* =========================================================
     LIENS DE LA CONFIG
     ========================================================= */
  var DESC = {
    fr: "KORA CLUB à Fès : maillots et kits enfant et adulte du 4 ans au XXL. Floquage nom + numéro 30 DH en 24 h à Fès, livraison 24-48 h partout au Maroc, échange gratuit 7 jours, paiement à la livraison.",
    ar: "KORA CLUB في فاس: قمصان وكيتات للدرّي والكبار من 4 سنين حتى XXL. الطباعة 30 درهم في 24 ساعة بفاس، التوصيل 24-48 ساعة لجميع المدن، تبديل مجاني في 7 أيام، والخلاص عند التوصيل."
  };
  function applyConfig() {
    var phone = $("#infoPhone"); if (phone) phone.textContent = CFG.contact.whatsappLocal;
    var waName = $("#waName"); if (waName) waName.textContent = CFG.brand.name;
    var agency = $("#agencyBtn"); if (agency) agency.href = agencyLink();
    var footAgency = $("#footAgency"); if (footAgency) footAgency.href = agencyLink();
    var menuAgency = $("#menuAgency"); if (menuAgency) menuAgency.href = agencyLink();
    var title = document.querySelector("title");
    if (title) title.textContent = CFG.brand.name + " — " + t(CFG.brand.tagline);
    if (metaDesc) metaDesc.setAttribute("content", DESC[lang]);
  }

  /* =========================================================
     LANGUE
     ========================================================= */
  function applyLang(next) {
    lang = next === "ar" ? "ar" : "fr";
    var ar = lang === "ar";
    html.lang = ar ? "ar" : "fr";
    html.dir = ar ? "rtl" : "ltr";
    $$("[data-fr]").forEach(function (el) {
      var txt = ar ? el.getAttribute("data-ar") : el.getAttribute("data-fr");
      if (txt != null) el.textContent = txt;
    });
    $$("[data-fr-html]").forEach(function (el) {
      var h = ar ? el.getAttribute("data-ar-html") : el.getAttribute("data-fr-html");
      if (h != null) el.innerHTML = h;
    });
    $$("[data-aria-fr]").forEach(function (el) {
      var a = ar ? el.getAttribute("data-aria-ar") : el.getAttribute("data-aria-fr");
      if (a) el.setAttribute("aria-label", a);
    });
    if (langBtn) {
      langBtn.textContent = ar ? "FR" : "AR";
      langBtn.setAttribute("aria-label", ar ? UI.langToFr.fr : UI.langToAr.ar);
    }
    try { localStorage.setItem(STORAGE_LANG, lang); } catch (e) {}
    // re-rendu de tout ce qui vient de settings.js
    renderProducts(); applyFilter(currentCat);
    updatePreview(); renderSizeTable(); runFinder(false); renderFaq();
    renderCart(); applyConfig();
    // popup produit ouvert : on rafraîchit les textes sans perdre le curseur
    if (pmIsOpen() && pmProduct) {
      var openId = pmProduct.id;
      var v = pmRange ? parseFloat(pmRange.value) : 0;
      openProduct(openId, true);
      if (pmRange && !isNaN(v)) { pmRange.value = String(v); updateModelSlider(); }
    }
    var bubble = $(".wa__bubble");
    if (bubble) bubble.dir = ar ? "rtl" : "ltr";
    closeMenu();
    refreshMotion();
  }
  if (langBtn) langBtn.addEventListener("click", function () { applyLang(lang === "ar" ? "fr" : "ar"); });

  /* =========================================================
     MOUVEMENT (GSAP + ScrollTrigger)
     ========================================================= */
  var motionMM = null;

  function fallbackReveal() {
    if (STLib) {
      try { STLib.getAll().forEach(function (st) { st.kill(); }); } catch (e) {}
    }
    if (gsapLib) {
      try { gsapLib.set(".product, .story__row, .rule, .faq__item, .size-table__row, .size-table__head, .finder, .offerbar, .preview__stage, .wa, .infos__list li, .tabs, .sec-head > *, .story__head > *, .stage__cell, .stage__img, .sticker, .stage__cap, .hero__line-in, .hero__lead, .hero__proof li, .hero__cta > *, .hero__hint", { clearProps: "opacity,visibility,transform,clipPath" }); } catch (e) {}
    }
  }

  function animateModalIn() {
    if (!gsapLib || reduceMotion.matches) return;
    if (pmBackdrop) gsapLib.fromTo(pmBackdrop, { autoAlpha: 0 }, { autoAlpha: 1, duration: .22, ease: "power2.out", overwrite: true, clearProps: "opacity,visibility" });
    if (pmPanel) gsapLib.fromTo(pmPanel, { opacity: 0, y: 22, scale: .985 }, { opacity: 1, y: 0, scale: 1, duration: .4, ease: "power3.out", overwrite: true, clearProps: "transform,opacity" });
  }

  function animateFilter() {
    if (!gsapLib || reduceMotion.matches) return;
    var vis = $$(".grid-products .product").filter(function (el) { return !el.hidden; });
    if (!vis.length) return;
    gsapLib.fromTo(vis, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: .35, stagger: .045, ease: "power2.out", overwrite: true, clearProps: "transform" });
  }

  function animateFinder() {
    if (!gsapLib || reduceMotion.matches || !finderSize) return;
    gsapLib.fromTo(finderSize, { scale: .82, autoAlpha: .25 }, {
      scale: 1, autoAlpha: 1, duration: .3, ease: "back.out(1.7)", overwrite: true,
      transformOrigin: html.dir === "rtl" ? "right center" : "left center", clearProps: "transform,opacity,visibility"
    });
  }

  function animatePrint() {
    if (!gsapLib || reduceMotion.matches || !pvNumText) return;
    gsapLib.fromTo(pvNumText, { scale: 1.07 }, { scale: 1, duration: .25, ease: "power3.out", transformOrigin: "50% 50%", overwrite: true, clearProps: "transform" });
  }

  function fromOnScroll(targets, fromVars, trigger, start) {
    var els = typeof targets === "string" ? $$(targets) : targets;
    if (!els.length) return;
    var vars = { autoAlpha: 0, y: 26, duration: .65, ease: "power3.out", stagger: .07 };
    if (fromVars) Object.keys(fromVars).forEach(function (k) { vars[k] = fromVars[k]; });
    vars.scrollTrigger = { trigger: trigger || els[0], start: start || "top 82%", once: true };
    gsapLib.from(els, vars);
  }

  function setupScrollAnimations() {
    /* 1. Entrée du héros : une seule timeline, ease-out marqué. */
    var tl = gsapLib.timeline({ defaults: { ease: "power4.out" } });
    tl.from(".hero__line-in", { yPercent: 112, duration: 1.05, stagger: .09 }, 0)
      .from(".hero__lead", { y: 22, autoAlpha: 0, duration: .6, ease: "power3.out" }, .35)
      .from(".hero__proof li", { y: 14, autoAlpha: 0, duration: .45, stagger: .06, ease: "power3.out" }, .5)
      .from(".hero__cta > *", { y: 16, autoAlpha: 0, duration: .5, stagger: .08, ease: "power3.out" }, .6)
      .from(".hero__hint", { autoAlpha: 0, duration: .5, ease: "power3.out" }, .78)
      .from(".stage__cell", { clipPath: "inset(100% 0% 0% 0%)", duration: 1.05, stagger: .1, ease: "power4.out" }, .1)
      .from(".stage__img", { scale: 1.12, duration: 1.5, stagger: .1, ease: "power3.out" }, .1)
      .from(".sticker", { scale: .55, rotation: "-=16", autoAlpha: 0, duration: .55, ease: "back.out(1.8)" }, .78)
      .from(".stage__cap", { y: 12, autoAlpha: 0, duration: .4, stagger: .07, ease: "power3.out" }, .9);

    /* 2. Histoire : titre à gauche, lignes à droite. */
    fromOnScroll(".story__head > *", { y: 28, stagger: .08 }, ".story", "top 80%");
    fromOnScroll(".story__row", { y: 22, stagger: .09 }, ".story__rows", "top 84%");
    fromOnScroll(".offerbar", { y: 26, scale: .985 }, ".offerbar", "top 88%");

    /* 3. Boutique : cartes en batch, une seule fois. */
    fromOnScroll(".shop .sec-head > *", { y: 26, stagger: .08 }, ".shop", "top 78%");
    fromOnScroll(".shop .tabs", { y: 14 }, ".shop .tabs", "top 88%");
    var prods = $$(".product");
    if (prods.length) {
      gsapLib.set(prods, { autoAlpha: 0, y: 28 });
      if (STLib) {
        STLib.batch(prods, {
          start: "top 88%",
          once: true,
          onEnter: function (batch) {
            gsapLib.to(batch, { autoAlpha: 1, y: 0, duration: .6, stagger: .07, ease: "power3.out", overwrite: true, clearProps: "transform" });
          }
        });
      } else {
        gsapLib.to(prods, { autoAlpha: 1, y: 0, duration: .5, stagger: .06, clearProps: "transform" });
      }
    }

    /* 4. Floquage : le maillot monte, puis dérive doucement au scroll. */
    fromOnScroll(".preview__type > *", { y: 24, stagger: .07 }, ".preview", "top 78%");
    fromOnScroll(".preview__stage", { y: 48, scale: .975, duration: .85 }, ".preview", "top 80%");
    if (STLib) {
      gsapLib.to(".shirt", {
        y: -16, ease: "none",
        scrollTrigger: { trigger: ".preview__stage", start: "top bottom", end: "bottom top", scrub: true }
      });
    }

    /* 5. Tailles : lignes du tableau + chercheur. */
    fromOnScroll(".size-table__head, .size-table__row", { x: html.dir === "rtl" ? 18 : -18, y: 0, duration: .42, stagger: .03 }, ".size-table", "top 84%");
    fromOnScroll(".finder", { y: 30, scale: .99 }, ".finder", "top 86%");

    /* 6. Règles, FAQ, contact. */
    fromOnScroll(".rule", { y: 24, stagger: .08 }, ".rules", "top 84%");
    fromOnScroll(".faq__item", { y: 18, stagger: .06 }, ".faq__list", "top 84%");
    fromOnScroll(".infos__list li", { y: 14, stagger: .05 }, ".infos__list", "top 84%");
    fromOnScroll(".wa", { y: 30, scale: .985, duration: .7 }, ".wa", "top 84%");

    // Recalcule après le chargement des polices et des images.
    var refresh = function () { try { STLib.refresh(); } catch (e) {} };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { setTimeout(refresh, 60); });
    window.addEventListener("load", function () { setTimeout(refresh, 60); });
  }

  function initMotion() {
    if (!gsapLib || !STLib) return;
    try {
      gsapLib.registerPlugin(STLib);
      gsapLib.defaults({ ease: "power3.out", duration: .6 });
      motionMM = gsapLib.matchMedia();
      motionMM.add("(prefers-reduced-motion: no-preference)", function () {
        try { setupScrollAnimations(); } catch (err) { fallbackReveal(); }
      });
    } catch (e) { fallbackReveal(); }
  }

  function refreshMotion() {
    if (!STLib) return;
    setTimeout(function () { try { STLib.refresh(); } catch (e) {} }, 120);
  }

  /* ---------- démarrage ---------- */
  applyLang(lang);
  initMotion();
})();
