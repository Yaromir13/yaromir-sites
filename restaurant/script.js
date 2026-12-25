/* ============================================================
   Ресторан «Виноград» — script.js
   Меню (рендер + фильтр), бронь, интерактив
   ============================================================ */
(function () {
  "use strict";
  var doc = document.documentElement;
  doc.classList.add("js");
  var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- данные меню ---------- */
  var DISHES = [
    { cat: "starters", name: "Тартар из говядины", desc: "С каперсами, дижоном и перепелиным желтком", price: 890, tag: "хит" },
    { cat: "starters", name: "Брускетты с томатами", desc: "Хлеб чиабатта, базилик, выдержанное масло", price: 540 },
    { cat: "starters", name: "Паштет утиный", desc: "Груша, бриошь, бальзамик", price: 720 },
    { cat: "starters", name: "Сырная тарелка", desc: "5 сортов сыра, мёд, орехи, виноград", price: 980 },

    { cat: "salads", name: "Салат с креветками", desc: "Микс-салаты, авокадо, цитрусовая заправка", price: 780, tag: "new" },
    { cat: "salads", name: "Зелёный салат с киноа", desc: "Киноа, огурец, авокадо, кунжут (veg)", price: 620, tag: "veg" },
    { cat: "salads", name: "Цезарь с курицей", desc: "Ромэн, пармезан, гренки, соус цезарь", price: 690 },
    { cat: "salads", name: "Свекла с козьим сыром", desc: "Запечённая свёкла, грецкий орех, рукола", price: 590, tag: "veg" },

    { cat: "mains", name: "Филе миньон на гриле", desc: "Соус из красного вина, картофельные крокеты", price: 1690, tag: "хит" },
    { cat: "mains", name: "Ризотто с белыми", desc: "Арборио, белые грибы, пармезан, трюфельное масло", price: 1180 },
    { cat: "mains", name: "Сибас на гриле", desc: "Овощи гриль, лимонное масло, каперсы", price: 1390 },
    { cat: "mains", name: "Паста с раком", desc: "Тальятелле, раки, томаты, чеснок, базилик", price: 1290 },
    { cat: "mains", name: "Утиная грудка", desc: "Вишнёвый соус, пюре из пастернака", price: 1490 },

    { cat: "desserts", name: "Тирамису", desc: "Классический с маскарпоне и кофейной пропиткой", price: 520, tag: "хит" },
    { cat: "desserts", name: "Чизкейк без выпечки", desc: "Ягодный соус, свежая ягода", price: 480 },
    { cat: "desserts", name: "Шоколадный фондан", desc: "Тёплый центр, ванильное мороженое", price: 560 },
    { cat: "desserts", name: "Панна-котта", desc: "Сливки, ваниль, ягодное кули", price: 420 },

    { cat: "drinks", name: "Домашний лимонад", desc: "Лимон, базилик, тоник (безалкогольный)", price: 320 },
    { cat: "drinks", name: "Чай в чайнике", desc: "Облепиха-мята или облепиха-имбирь, 600 мл", price: 380 },
    { cat: "drinks", name: "Игристое Prosecco", desc: "Италия, бокал 150 мл", price: 490 },
    { cat: "drinks", name: "Киндзмараули · красное", desc: "Грузия, бокал 150 мл", price: 520 }
  ];

  var grid = document.getElementById("menuGrid");
  function dishHTML(d) {
    var tag = "";
    if (d.tag === "хит") tag = '<span class="dish-tag hit">хит</span>';
    else if (d.tag === "veg") tag = '<span class="dish-tag">veg</span>';
    else if (d.tag) tag = '<span class="dish-tag">новинка</span>';
    return '<div class="dish" data-cat="' + d.cat + '">' +
      '<div><div class="dish-name">' + d.name + tag + '</div>' +
      '<div class="dish-desc">' + d.desc + '</div></div>' +
      '<div class="dish-price">' + d.price + ' ₽</div>' +
      '</div>';
  }
  if (grid) {
    grid.innerHTML = DISHES.map(dishHTML).join("");
    var tabs = document.querySelectorAll(".menu-tab");
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        tabs.forEach(function (t) { t.classList.remove("active"); });
        tab.classList.add("active");
        var cat = tab.dataset.cat;
        document.querySelectorAll(".dish").forEach(function (dish) {
          dish.classList.toggle("hide", cat !== "all" && dish.dataset.cat !== cat);
        });
      });
    });
  }

  /* ---------- header / to-top ---------- */
  var header = document.getElementById("header");
  var toTop = document.getElementById("toTop");
  function onScroll() {
    var y = scrollY;
    header.classList.toggle("scrolled", y > 40);
    if (toTop) toTop.classList.toggle("show", y > 600);
  }
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener("click", function () {
    scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  });

  /* ---------- mobile menu ---------- */
  var burger = document.getElementById("burger");
  burger.addEventListener("click", function () { document.body.classList.toggle("menu-open"); });
  document.querySelectorAll(".mobile-menu a").forEach(function (a) {
    a.addEventListener("click", function () { document.body.classList.remove("menu-open"); });
  });

  /* ---------- reveal ---------- */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });

  /* ---------- counters ---------- */
  var cio = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      cio.unobserve(e.target);
      var el = e.target, end = +el.dataset.count, t0 = null;
      function step(t) {
        if (!t0) t0 = t;
        var k = Math.min((t - t0) / 1400, 1);
        k = 1 - Math.pow(1 - k, 3);
        el.textContent = Math.round(end * k);
        if (k < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }, { threshold: 0.6 });
  document.querySelectorAll("[data-count]").forEach(function (el) { cio.observe(el); });

  /* ---------- active nav ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav a"));
  var sections = navLinks.map(function (a) { return document.querySelector(a.getAttribute("href")); }).filter(Boolean);
  var navIo = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      navLinks.forEach(function (a) { a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id); });
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  sections.forEach(function (s) { navIo.observe(s); });

  /* ---------- guests picker ---------- */
  var guestBtns = document.querySelectorAll(".guest-btn");
  guestBtns.forEach(function (b) {
    b.addEventListener("click", function () {
      guestBtns.forEach(function (x) { x.classList.remove("active"); });
      b.classList.add("active");
    });
  });

  /* ---------- reservation form ---------- */
  var resForm = document.getElementById("resForm");
  if (resForm) {
    resForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var btn = resForm.querySelector('button[type="submit"]');
      if (btn) { btn.textContent = "Забронировано ✓"; btn.disabled = true; }
      resForm.classList.add("sent");
    });
  }

  /* ---------- phone mask ---------- */
  document.querySelectorAll('input[type="tel"]').forEach(function (inp) {
    inp.addEventListener("input", function () {
      var d = inp.value.replace(/\D/g, "").slice(0, 11);
      if (d.startsWith("8")) d = "7" + d.slice(1);
      if (d && !d.startsWith("7")) d = "7" + d;
      var out = "+7";
      if (d.length > 1) out += " " + d.slice(1, 4);
      if (d.length > 4) out += " " + d.slice(4, 7);
      if (d.length > 7) out += "-" + d.slice(7, 9);
      if (d.length > 9) out += "-" + d.slice(9, 11);
      inp.value = out;
    });
  });
})();