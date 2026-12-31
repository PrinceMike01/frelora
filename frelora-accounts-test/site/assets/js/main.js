/* ===== FRELORA ENGINE — shared across all pages ===== */
(function () {
"use strict";
var $ = function (s) { return document.querySelector(s); };
var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
var root = document.documentElement;
var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var fine = window.matchMedia("(pointer: fine)").matches;

var EMAIL = "hello@" + BRAND.toLowerCase() + "freight.com";

var LANG = "en";
try { var saved = localStorage.getItem("mf-lang"); if (saved && LOCALES[saved]) LANG = saved; } catch (e) {}
function t(k) {
  var e = I18N[k]; if (!e) return k;
  var s = e[LANG] || e.en;
  return s.indexOf("{tz}") < 0 ? s : s.replace("{tz}", nyZone());
}
/* New York time zone name: EST in winter, EDT in summer, ET if the browser can't tell. Write {tz} in a text to show it */
function nyZone() {
  var z = "ET";
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", timeZoneName: "short" }).formatToParts(new Date()).forEach(function (p) { if (p.type === "timeZoneName" && /^E[SD]T$/.test(p.value)) z = p.value; });
  } catch (e) {}
  return z;
}
function locale() { return LOCALES[LANG] || "en-US"; }

/* ---------- shared header / footer / floats ---------- */
var NAV = [["index.html", "nav.home", "index"], ["about.html", "nav.about", "about"], ["services.html", "nav.services", "services"], ["tracking.html", "nav.tracking", "tracking"], ["faq.html", "nav.faq", "faq"], ["contact.html", "nav.contact", "contact"]];
function navLinks() {
  return NAV.map(function (n) { return '<a href="' + n[0] + '" data-page="' + n[2] + '" data-i18n="' + n[1] + '">' + t(n[1]) + "</a>"; }).join("");
}
var HEADER =
'<div class="topbar"><a href="tel:' + TOP_PHONE.replace(/[^+\d]/g, "") + '"><i class="fas fa-phone" aria-hidden="true"></i>' + TOP_PHONE + '</a>' +
'<span class="tb-h"><i class="fas fa-clock" aria-hidden="true"></i><span class="tb-l" data-i18n="top.hours">' + t("top.hours") + '</span><span class="tb-s" data-i18n="top.hours.s">' + t("top.hours.s") + '</span> <span id="topZone">ET</span></span></div>' +
'<nav class="navbar" id="navbar" aria-label="Primary">' +
'<a href="index.html" class="logo"><span class="logo-ic"><i class="fas fa-globe"></i></span><span data-brand>' + BRAND + '</span><em>.</em></a>' +
'<div class="nav-r"><ul class="nav-links">' +
NAV.map(function (n) { return '<li><a href="' + n[0] + '" data-page="' + n[2] + '" data-i18n="' + n[1] + '">' + t(n[1]) + "</a></li>"; }).join("") +
'<li><a href="quote.html" class="btn-q" data-i18n="nav.quote">' + t("nav.quote") + "</a></li></ul>" +
'<div class="langwrap"><button class="icobtn" id="langBtn" data-i18n-aria="a11y.lang" aria-haspopup="true" aria-expanded="false"><i class="fas fa-globe"></i><span id="langCur">EN</span><i class="fas fa-chevron-down caret"></i></button>' +
'<div class="langmenu" id="langMenu" hidden>' +
LANGS.map(function (l) { return '<button type="button" data-lang="' + l[0] + '">' + l[1] + "<small>" + l[0].toUpperCase() + "</small></button>"; }).join("") +
"</div></div>" +
'<button class="icobtn" id="themeToggle" data-i18n-aria="a11y.theme"><i class="fas fa-moon" id="themeIcon"></i></button>' +
'<button class="burger" id="burger" data-i18n-aria="a11y.menu" aria-expanded="false"><span></span><span></span><span></span></button>' +
"</div></nav>" +
'<div class="mmenu" id="mmenu" hidden>' + navLinks() +
'<a href="quote.html" class="menu-cta" data-i18n="nav.quote">' + t("nav.quote") + "</a>" +
'<div class="m-langs">' + LANGS.map(function (l) { return '<button type="button" data-lang="' + l[0] + '">' + l[1] + "</button>"; }).join("") + "</div></div>";
var FOOTER =
'<div class="f-main"><div class="f-brand">' +
'<a href="index.html" class="logo" style="display:inline-flex"><span class="logo-ic"><i class="fas fa-globe"></i></span><span data-brand>' + BRAND + '</span><em>.</em></a>' +
'<p class="f-tag" data-i18n="brand.tagline">' + t("brand.tagline") + "</p>" +
'<p data-i18n="footer.blurb">' + t("footer.blurb") + "</p>" +
'<div class="f-soc"><a href="https://www.linkedin.com" target="_blank" rel="noopener" aria-label="LinkedIn"><i class="fab fa-linkedin-in"></i></a><a href="https://x.com" target="_blank" rel="noopener" aria-label="X"><i class="fab fa-x-twitter"></i></a><a href="https://www.instagram.com" target="_blank" rel="noopener" aria-label="Instagram"><i class="fab fa-instagram"></i></a><a href="https://www.youtube.com" target="_blank" rel="noopener" aria-label="YouTube"><i class="fab fa-youtube"></i></a></div></div>' +
'<div class="f-col"><h4 data-i18n="footer.svc">' + t("footer.svc") + "</h4><ul>" +
["svc.ocean", "svc.air", "svc.road", "svc.ware", "svc.customs", "svc.cold"].map(function (k) { return '<li><a href="services.html#' + k.slice(4) + '"><i class="fas fa-chevron-right"></i><span data-i18n="' + k + '">' + t(k) + "</span></a></li>"; }).join("") + "</ul></div>" +
'<div class="f-col"><h4 data-i18n="footer.co">' + t("footer.co") + "</h4><ul>" +
[["about.html", "nav.about"], ["tracking.html", "nav.tracking"], ["faq.html", "nav.faq"], ["contact.html", "nav.contact"], ["quote.html", "nav.quote"]].map(function (n) { return '<li><a href="' + n[0] + '"><i class="fas fa-chevron-right"></i><span data-i18n="' + n[1] + '">' + t(n[1]) + "</span></a></li>"; }).join("") + "</ul></div>" +
'<div class="f-col f-bul"><h4 data-i18n="footer.bulletin">' + t("footer.bulletin") + "</h4>" +
'<p data-i18n="footer.bulletin.p">' + t("footer.bulletin.p") + "</p>" +
'<form class="bul-form" id="bulForm" novalidate><input type="email" id="bulEmail" required data-i18n-ph="footer.bulletin.ph" placeholder="' + t("footer.bulletin.ph") + '" aria-label="Email"><button type="submit" aria-label="Subscribe"><i class="fas fa-arrow-right"></i></button></form>' +
'<div class="bul-ok" id="bulOk" tabindex="-1" hidden><i class="fas fa-clock"></i><span data-i18n="footer.bulletin.ok">' + t("footer.bulletin.ok") + "</span></div>" +
'<div class="bul-note" data-i18n="footer.bulletin.note">' + t("footer.bulletin.note") + "</div></div></div>" +
'<div class="f-status"><div class="f-live"><i></i><span data-i18n="footer.live">' + t("footer.live") + '</span><small data-i18n="footer.uptime">· ' + t("footer.uptime") + "</small></div>" +
'<div class="f-clocks"><div class="f-clock"><b>NYC</b><span id="ckNYC">--:--:--</span></div><div class="f-clock"><b>RTM</b><span id="ckRTM">--:--:--</span></div><div class="f-clock"><b>SIN</b><span id="ckSIN">--:--:--</span></div><div class="f-clock"><b>PUS</b><span id="ckPUS">--:--:--</span></div></div></div>' +
'<div class="f-bot"><p>© <span id="yr"></span> <span data-brand>' + BRAND + '</span> Freight Group LLC · 350 Fifth Avenue, New York · +1 (800) 555-6736 · <span data-i18n="footer.rights">' + t("footer.rights") + "</span></p>" +
'<div class="f-legal"><button type="button" data-legal="privacy" data-i18n="footer.privacy">' + t("footer.privacy") + '</button><button type="button" data-legal="terms" data-i18n="footer.terms">' + t("footer.terms") + '</button><button type="button" data-legal="cookies" data-i18n="footer.cookies">' + t("footer.cookies") + "</button></div></div>";
var FLOATS =
'<a class="wa" href="https://wa.me/15551234567" target="_blank" rel="noopener" data-i18n-aria="a11y.wa"><i class="fab fa-whatsapp"></i></a>' +
'<button class="totop" id="totop" data-i18n-aria="a11y.top"><i class="fas fa-arrow-up"></i></button>' +
'<div class="modal" id="legalModal" hidden role="dialog" aria-modal="true"><div class="modal-bg" id="legalBg"></div><div class="modal-p"><button class="modal-x" id="legalX" aria-label="Close"><i class="fas fa-xmark"></i></button><h3 id="legalTitle"></h3><p id="legalBody"></p></div></div>';
if ($("#siteHeader")) $("#siteHeader").innerHTML = HEADER;
if ($("#siteFooter")) { $("#siteFooter").innerHTML = FOOTER; $("#siteFooter").className = "footer"; }
document.body.insertAdjacentHTML("beforeend", FLOATS);
var page = document.body.dataset.page || "index";
$$("[data-page]").forEach(function (a) { a.classList.toggle("on", a.dataset.page === page); });
$("#yr").textContent = new Date().getFullYear();

/* ---------- brand hydration ---------- */
var fav = document.querySelector('link[rel="icon"]');
if (!fav) { fav = document.createElement("link"); fav.rel = "icon"; document.head.appendChild(fav); }
fav.href = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#C2570B"/><text x="16" y="22" font-family="Arial" font-size="15" font-weight="700" text-anchor="middle" fill="white">' + BRAND.charAt(0) + "</text></svg>");
$$('a[href^="mailto:"]').forEach(function (a) { a.href = "mailto:" + EMAIL; if (a.textContent.indexOf("@") > -1) a.textContent = EMAIL; });

/* ---------- i18n engine ---------- */
function applyI18n() {
  root.lang = LANG;
  $$("[data-i18n]").forEach(function (el) { el.textContent = t(el.dataset.i18n); });
  $$("[data-i18n-ph]").forEach(function (el) { el.placeholder = t(el.dataset.i18nPh); });
  $$("[data-i18n-aria]").forEach(function (el) { el.setAttribute("aria-label", t(el.dataset.i18nAria)); });
  $$("[data-brand]").forEach(function (el) { el.textContent = BRAND; });
  var tk = document.body.dataset.title;
  if (tk) document.title = t(tk) + " — " + BRAND;
  var md = document.querySelector('meta[name="description"]');
  if (!md) { md = document.createElement("meta"); md.name = "description"; document.head.appendChild(md); }
  md.setAttribute("content", t("meta.desc"));
  $("#langCur").textContent = LANG.toUpperCase();
  $$("[data-lang]").forEach(function (b) { b.classList.toggle("on", b.dataset.lang === LANG); });
  refreshCarousel();
  refreshMapPopups();
}
function setLang(l) {
  LANG = l;
  try { localStorage.setItem("mf-lang", l); } catch (e) {}
  applyI18n();
}
$$("[data-lang]").forEach(function (b) { b.addEventListener("click", function () { setLang(b.dataset.lang); closeLang(); setMenu(false); }); });
var langBtn = $("#langBtn"), langMenu = $("#langMenu");
function closeLang() { langMenu.hidden = true; langBtn.setAttribute("aria-expanded", "false"); }
langBtn.addEventListener("click", function (e) { e.stopPropagation(); langMenu.hidden = !langMenu.hidden; langBtn.setAttribute("aria-expanded", String(!langMenu.hidden)); });
document.addEventListener("click", function (e) { if (!langMenu.hidden && !e.target.closest(".langwrap")) closeLang(); });

/* ---------- theme ---------- */
var themeBtn = $("#themeToggle"), themeIcon = $("#themeIcon"), tiles = null;
function mapStyle(dark) { return "https://tiles.openfreemap.org/styles/" + (dark ? "dark" : "positron"); }
function syncTheme() {
  var dark = root.getAttribute("data-theme") === "dark";
  themeIcon.className = "fas " + (dark ? "fa-sun" : "fa-moon");
  var meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", dark ? "#0B0D11" : "#F7F5F1");
  if (tiles && tiles.getMaplibreMap()) tiles.getMaplibreMap().setStyle(mapStyle(dark));
}
themeBtn.addEventListener("click", function () {
  var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  root.classList.add("theming");
  root.setAttribute("data-theme", next);
  try { localStorage.setItem("mf-theme", next); } catch (e) {}
  syncTheme();
  setTimeout(function () { root.classList.remove("theming"); }, 500);
});
syncTheme();

/* ---------- mobile menu ---------- */
var burger = $("#burger"), mmenu = $("#mmenu");
function setMenu(open) { mmenu.hidden = !open; burger.classList.toggle("x", open); burger.setAttribute("aria-expanded", String(open)); document.body.classList.toggle("lock", open); $("#navbar").classList.toggle("open", open); }
burger.addEventListener("click", function () { setMenu(mmenu.hidden); });
$$("#mmenu a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });

/* ---------- preloader ---------- */
var pre = $("#preloader"), preOff = false;
function hidePre() { if (preOff || !pre) return; preOff = true; pre.classList.add("off"); setTimeout(function () { if (pre.parentNode) pre.remove(); }, 800); }
window.addEventListener("load", function () { setTimeout(hidePre, reduce ? 0 : 500); });
setTimeout(hidePre, reduce ? 0 : 2400);

/* ---------- cursor ---------- */
var dot = $("#cursorDot"), ring = $("#cursorRing");
if (dot && ring && fine && !reduce) {
  var mx = 0, my = 0, rx = 0, ry = 0;
  document.addEventListener("mousemove", function (e) { mx = e.clientX; my = e.clientY; dot.style.left = mx - 3.5 + "px"; dot.style.top = my - 3.5 + "px"; });
  (function loop() { rx += (mx - rx) * .16; ry += (my - ry) * .16; var h = ring.classList.contains("hov") ? 28 : 19; ring.style.left = rx - h + "px"; ring.style.top = ry - h + "px"; requestAnimationFrame(loop); })();
  $$("a,button,summary,.svc,.deal,.stat,.tcard,.cert,.off,.val").forEach(function (el) {
    el.addEventListener("mouseenter", function () { ring.classList.add("hov"); });
    el.addEventListener("mouseleave", function () { ring.classList.remove("hov"); });
  });
} else { if (dot) dot.remove(); if (ring) ring.remove(); }

/* ---------- scroll chrome ---------- */
var navbar = $("#navbar"), prog = $("#progress"), totop = $("#totop"), slides = $("#slides");
var tick = false;
function onScroll() {
  var y = window.scrollY || 0;
  navbar.classList.toggle("scrolled", y > 60);
  var h = document.documentElement.scrollHeight - window.innerHeight;
  prog.style.width = (h > 0 ? y / h * 100 : 0) + "%";
  totop.classList.toggle("on", y > 600);
  if (slides && !reduce && y < window.innerHeight * 1.2) slides.style.transform = "translate3d(0," + y * .28 + "px,0)";
  tick = false;
}
window.addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
onScroll();
totop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); });

/* ---------- reveals + counters ---------- */
var rvs = $$(".rv,.rv-l,.rv-r,.rv-s");
if ("IntersectionObserver" in window && !reduce) {
  var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("vis"); io.unobserve(en.target); } }); }, { threshold: .12, rootMargin: "0px 0px -40px 0px" });
  rvs.forEach(function (el) { io.observe(el); });
} else rvs.forEach(function (el) { el.classList.add("vis"); });
function count(el, target, dur) {
  if (reduce) { el.textContent = target; return; }
  var t0 = performance.now();
  (function step(now) { var p = Math.min(1, (now - t0) / dur); el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); })(t0);
}
var statsEl = $("#statsGrid");
if (statsEl && "IntersectionObserver" in window) {
  var cio = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { $$(".cnt").forEach(function (c) { count(c, parseInt(c.dataset.target, 10), 1800); }); cio.disconnect(); } }); }, { threshold: .3 });
  cio.observe(statsEl);
} else $$(".cnt").forEach(function (c) { c.textContent = c.dataset.target; });

/* ---------- hero carousel ---------- */
var SLIDES = [{ k: "slide.ocean", w: "hero.sea", ic: "fa-ship", rt: "Shanghai → Rotterdam" }, { k: "slide.air", w: "hero.air", ic: "fa-plane", rt: "Frankfurt → Chicago" }, { k: "slide.road", w: "hero.road", ic: "fa-truck-moving", rt: "Rotterdam → Milan" }, { k: "slide.rail", w: "hero.rail", ic: "fa-train", rt: "Chongqing → Duisburg" }];
var slideEls = $$(".slide"), cIdx = 0, playing = !reduce, hoverP = false, elapsed = 0, lastT = performance.now(), wTok = 0;
var dotsWrap = $("#dots");
function refreshCarousel() {
  if (!slideEls.length) return;
  $("#modeWord").textContent = t(SLIDES[cIdx].w);
  $("#carIcon").className = "fas " + SLIDES[cIdx].ic;
  $("#carLabel").textContent = t(SLIDES[cIdx].k);
  $("#carRoute").textContent = SLIDES[cIdx].rt;
}
if (slideEls.length) {
  SLIDES.forEach(function (s, i) {
    var b = document.createElement("button");
    b.className = "dot" + (i === 0 ? " on" : ""); b.type = "button";
    b.setAttribute("aria-label", "Slide " + (i + 1));
    b.addEventListener("click", function () { goTo(i); });
    dotsWrap.appendChild(b);
  });
  var dots = $$(".dot");
  var goTo = function (i) {
    cIdx = (i + SLIDES.length) % SLIDES.length;
    slideEls.forEach(function (el, k) { el.classList.toggle("on", k === cIdx); el.setAttribute("aria-hidden", k === cIdx ? "false" : "true"); });
    dots.forEach(function (d, k) { d.classList.toggle("on", k === cIdx); });
    $("#carNum").textContent = ("0" + (cIdx + 1)).slice(-2);
    var tok = ++wTok, w = $("#modeWord");
    w.classList.add("out");
    setTimeout(function () { if (tok !== wTok) return; w.textContent = t(SLIDES[cIdx].w); w.classList.remove("out"); }, reduce ? 0 : 300);
    $("#carIcon").className = "fas " + SLIDES[cIdx].ic;
    $("#carLabel").textContent = t(SLIDES[cIdx].k);
    $("#carRoute").textContent = SLIDES[cIdx].rt;
    elapsed = 0;
  };
  $("#prevBtn").addEventListener("click", function () { goTo(cIdx - 1); });
  $("#nextBtn").addEventListener("click", function () { goTo(cIdx + 1); });
  $("#playBtn").addEventListener("click", function () {
    playing = !playing;
    $("#playIcon").className = "fas " + (playing ? "fa-pause" : "fa-play");
    $("#playBtn").setAttribute("aria-pressed", String(playing));
    if (!playing) $("#sprog").style.width = "0%";
  });
  var ui = $("#carUi");
  ui.addEventListener("pointerenter", function () { hoverP = true; });
  ui.addEventListener("pointerleave", function () { hoverP = false; });
  (function loop(now) {
    var dt = Math.min(now - lastT, 100); lastT = now;
    if (playing && !hoverP && !document.hidden) { elapsed += dt; if (elapsed >= 7000) { goTo(cIdx + 1); } $("#sprog").style.width = elapsed / 7000 * 100 + "%"; }
    requestAnimationFrame(loop);
  })(performance.now());
}

/* ---------- shared tracking box (home and tracking pages) ---------- */
function setUpTrackBox(o) {
  var form = $(o.form), field = $(o.input), err = $(o.error);
  if (!form) return;
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var v = field.value.trim();
    err.hidden = !!v;
    if (v) { o.onNumber(v); return; }
    form.classList.add("shake"); setTimeout(function () { form.classList.remove("shake"); }, 500);
  });
  field.addEventListener("input", function () { err.hidden = true; });
}
/* the box on the home page opens the tracking page with the number already entered */
setUpTrackBox({ form: "#heroTrack", input: "#heroInput", error: "#heroErr", onNumber: function (v) { window.location.href = "tracking.html?code=" + encodeURIComponent(v.slice(0, 40)); } });

/* Tracking page. Nobody needs an account. Only the one example can be opened; every other code is not found. */
setUpTrackBox({ form: "#shipForm", input: "#shipInput", error: "#shipErr", onNumber: function (v) {
  var found = v.toUpperCase() === "FRL-EXAMPLE";
  $("#shipNone").hidden = found; $("#example").hidden = !found;
  $("#exBar").hidden = $("#exNow").hidden = !found;
  showExample(found);
  $("#shipForm").scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
} });
if ($("#shipInput")) $("#shipInput").addEventListener("input", function () { $("#shipNone").hidden = true; });

/* ---------- SAMPLE ROUTES (invented, for show) ----------
   One set is on the map at a time, and it changes every ROUTE_DAYS days.
   Add, edit or remove sets here. When real tracking is connected, replace
   todaysRoutes() with the real shipments.
   eta = days after the set starts (for planes, days after today).
   pts = [latitude, longitude] points that the vehicle passes through. */
var ROUTE_DAYS = 3;
/* MAP SPEED: how fast each vehicle moves, in screen dots per second on the map as it first opens.
   Double a number to go twice as fast, halve it to go half as fast. */
var MAP_SPEED = { plane: .8, truck: .22, ship: .15, parcel: .25 }; /* parcel = the example on the tracking page */
var ROUTE_IDS = { ship: "FRL-2026-84921", plane: "FR-8841", truck: "NL-88-XK-4" };
var ROUTE_SETS = [
  [ { type: "ship", lane: "Douala, Cameroon → Antwerp, Belgium", eta: 8, pts: [[3.8, 9.4], [3.9, 8.9], [3, 7.5], [3.6, -8], [9, -16.5], [15, -19], [28.5, -17.2], [43.5, -11], [48.8, -6], [50.2, -1], [51.1, 1.6], [51.5, 3]] },
    { type: "plane", lane: "Nairobi, Kenya → Amsterdam, Netherlands", eta: 0, pts: [[-1.3, 36.9], [52.3, 4.8]] },
    { type: "truck", lane: "Lyon, France → Prague, Czechia", eta: 2, pts: [[45.8, 4.8], [47.2, 6], [48.6, 7.8], [49, 8.4], [49.5, 11.1], [50.1, 14.4]] } ],
  [ { type: "ship", lane: "Shanghai, China → Rotterdam, Netherlands", eta: 12, pts: [[31.2, 122.3], [28, 122.2], [24.5, 119.3], [21, 115.5], [8, 108.5], [1.4, 104.6], [1.2, 103.8], [2.9, 100.9], [5.9, 97.2], [6.2, 94.5], [5.6, 80.5], [13, 52], [12.1, 45], [12.6, 43.3], [20, 38.5], [27.6, 34], [29.9, 32.55], [31.4, 32.4], [34, 24], [37.4, 11], [37.4, 7], [36.3, -1], [35.95, -5.6], [36.6, -9.5], [43.5, -10.5], [48.8, -6], [50.2, -1], [51.1, 1.6], [52, 3.9]] },
    { type: "plane", lane: "Frankfurt, Germany → Chicago, United States", eta: 0, pts: [[50, 8.6], [42, -87.9]] },
    { type: "truck", lane: "Rotterdam, Netherlands → Milan, Italy", eta: 2, pts: [[51.9, 4.5], [50.8, 4.4], [48.9, 2.4], [46.2, 6.1], [45.5, 9.2]] } ],
  [ { type: "ship", lane: "Santos, Brazil → Rotterdam, Netherlands", eta: 9, pts: [[-24.1, -46.2], [-23.9, -41.5], [-8, -33.6], [15, -27], [43.5, -11], [48.8, -6], [50.2, -1], [51.1, 1.6], [52, 3.9]] },
    { type: "plane", lane: "Toronto, Canada → Oslo, Norway", eta: 1, pts: [[43.7, -79.6], [60.2, 11.1]] },
    { type: "truck", lane: "Madrid, Spain → Berlin, Germany", eta: 2, pts: [[40.4, -3.7], [43.2, -2.2], [43.4, -1.4], [44.8, -.5], [48.9, 2.4], [50.8, 4.4], [51.5, 7.5], [52.5, 13.4]] } ],
  [ { type: "ship", lane: "Mumbai, India → Genoa, Italy", eta: 8, pts: [[18.9, 72.6], [13, 52], [12.1, 45], [12.6, 43.3], [20, 38.5], [27.6, 34], [29.9, 32.55], [31.4, 32.4], [33.8, 25], [36.6, 15.8], [38.15, 15.6], [40, 13], [43.1, 9.7], [44.3, 8.9]] },
    { type: "plane", lane: "Dubai, UAE → London, United Kingdom", eta: 0, pts: [[25.3, 55.4], [51.5, -.5]] },
    { type: "truck", lane: "Dallas, United States → Toronto, Canada", eta: 2, pts: [[32.8, -96.8], [35.1, -90], [38.3, -85.8], [40, -83], [42.3, -83], [43.7, -79.4]] } ],
  [ { type: "ship", lane: "New York, United States → Lagos, Nigeria", eta: 9, pts: [[40.4, -73.8], [36, -60], [16, -21], [7, -15], [3.6, -8], [4, 0], [6.3, 3.4]] },
    { type: "plane", lane: "Tokyo, Japan → Singapore", eta: 0, pts: [[35.8, 140.4], [1.4, 104]] },
    { type: "truck", lane: "Istanbul, Turkey → Munich, Germany", eta: 2, pts: [[41, 28.9], [42.7, 23.3], [44.8, 20.5], [45.8, 16], [47.8, 13], [48.1, 11.6]] } ],
  [ { type: "ship", lane: "Singapore → Durban, South Africa", eta: 7, pts: [[1.2, 103.7], [2.9, 100.9], [5.9, 97.2], [6.2, 94.5], [-15, 65], [-27, 48], [-29.9, 31.2]] },
    { type: "plane", lane: "Johannesburg, South Africa → Paris, France", eta: 1, pts: [[-26.1, 28.2], [49, 2.5]] },
    { type: "truck", lane: "Warsaw, Poland → Milan, Italy", eta: 2, pts: [[52.2, 21], [50.1, 18.9], [48.2, 16.4], [46.6, 14], [45.5, 12.2], [45.5, 9.2]] } ],
  [ { type: "ship", lane: "Rotterdam, Netherlands → Halifax, Canada", eta: 6, pts: [[52, 3.9], [51.1, 1.6], [50.2, -1], [49.2, -6], [46, -48], [43.8, -60], [44.5, -63.4]] },
    { type: "plane", lane: "Seoul, South Korea → Sydney, Australia", eta: 0, pts: [[37.5, 126.5], [-33.9, 151.2]] },
    { type: "truck", lane: "Los Angeles, United States → Chicago, United States", eta: 2, pts: [[34, -118.2], [36.2, -115.1], [40.8, -111.9], [41.1, -104.8], [41.3, -96], [41.9, -87.7]] } ]
];
function dayNumber() { var n = new Date(); return Math.floor(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) / 864e5); }
function todaysRoutes() {
  var day = dayNumber(), turn = Math.floor(day / ROUTE_DAYS), start = turn * ROUTE_DAYS - day, n = new Date();
  var date = function (off) { return new Date(n.getFullYear(), n.getMonth(), n.getDate() + off, 12); };
  return ROUTE_SETS[turn % ROUTE_SETS.length].map(function (r) {
    var from = r.type === "plane" ? 0 : start;
    return { id: ROUTE_IDS[r.type], type: r.type, lane: r.lane, pts: r.pts, eta: date(from + r.eta) };
  });
}

/* ---------- fleet map ---------- */
var mapAssets = [];
function refreshMapPopups() {
  mapAssets.forEach(function (a) {
    a.marker.setPopupContent("<b>" + a.id + "</b><br>" + a.lane + "<br>" + t("track.eta") + ": " + a.eta.toLocaleDateString(locale(), { month: "short", day: "2-digit" }));
  });
}
/* ---------- shared map ----------
   makeMap("#boxId") puts the map in that box and returns it, ready for markers and routes. */
function makeMap(box) {
  if (!window.L || !$(box)) return null;
  var map = L.map($(box), { scrollWheelZoom: false, worldCopyJump: true, minZoom: 2 }).setView([28, 20], 2);
  map.setMaxZoom(18);
  /* map background: OpenFreeMap (free, no API key) */
  map.attributionControl.addAttribution('<a href="https://openfreemap.org">OpenFreeMap</a> &copy; <a href="https://www.openmaptiles.org/">OpenMapTiles</a> Data from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>');
  var mapCss = document.createElement("link");
  mapCss.rel = "stylesheet"; mapCss.href = "assets/lib/maplibre-gl.css";
  document.head.appendChild(mapCss);
  var loadScript = function (src, next) {
    var s = document.createElement("script");
    s.src = src; s.onload = next;
    document.head.appendChild(s);
  };
  loadScript("assets/lib/maplibre-gl.js", function () {
    loadScript("assets/lib/leaflet-maplibre-gl.js", function () {
      var wait = $("#mapWait"), say = function (key) { if (wait) { wait.hidden = !key; if (key) { wait.dataset.i18n = key; wait.textContent = t(key); } } };
      try {
        tiles = L.maplibreGL({ style: mapStyle(root.getAttribute("data-theme") === "dark"), attributionControl: { customAttribution: "" } }).addTo(map);
        var gl = tiles.getMaplibreMap(), shown = false;
        gl.once("load", function () { shown = true; say(""); });
        gl.on("error", function () { if (!shown) say("x.map.err"); });
      } catch (e) { tiles = null; say("x.map.err"); }
    });
  });
  setTimeout(function () { map.invalidateSize(); }, 300);
  return map;
}
/* ---------- transport icons, shared by both maps ----------
   All are drawn facing right. faceVehicle turns them the way they travel. */
var ICONS = {
  ship: '<svg class="veh" viewBox="0 0 24 24" aria-hidden="true"><path d="M1.5 14.5h21.5l-3.6 5.5H4zM3 6h3.4v7.3H3zM7.6 9.3h3.6v4H7.6zM12 9.3h3.6v4H12zM16.4 9.3H20v4h-3.6zM9.8 5h3.6v3.5H9.8z"/></svg>',
  plane: '<i class="veh fas fa-plane"></i>',
  truck: '<i class="veh fas fa-truck-moving"></i>',
  train: '<svg class="veh" viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M1 5h13.5C19 5 23 9.6 23 14.2V17H1zM3 7.8h3.6v3.6H3zM8.2 7.8h3.6v3.6H8.2zM13.4 7.8h1.4c2 .2 3.6 1.6 4.7 3.6h-6.1z"/><path d="M4 18h3v1.6H4zM16 18h3v1.6h-3zM1 20.2h22v1.5H1z"/></svg>',
  bus: '<svg class="veh" viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M3 5h15.5c1.6 0 2.4.8 2.9 2.4L23 13v4.2h-1.9a3 3 0 0 0-5.8 0H9.7a3 3 0 0 0-5.8 0H1V7a2 2 0 0 1 2-2zM3.2 7.6h3.6v3.6H3.2zM8.2 7.6h3.6v3.6H8.2zM13.2 7.6h3.6v3.6h-3.6zM18.2 7.6h1.3l1.1 3.6h-2.4z"/><path d="M4.8 18a2 2 0 1 0 4 0a2 2 0 1 0-4 0zM16.2 18a2 2 0 1 0 4 0a2 2 0 1 0-4 0z"/></svg>'
};
/* the plane turns fully; the others are side views, so they face left or right and tilt a little */
function faceVehicle(el, type, p, q) {
  var veh = el.querySelector(".veh"), left = q.x < p.x, deg = Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI;
  if (type === "plane") veh.style.transform = "rotate(" + deg + "deg)";
  else veh.style.transform = (left ? "scaleX(-1) " : "") + "rotate(" + Math.max(-30, Math.min(30, left ? (deg > 0 ? 180 - deg : -180 - deg) : deg)) + "deg)";
}
/* planes follow the curved shortest path over the globe */
var flightPath = function (a, b) {
  var R = Math.PI / 180, v = function (p) { return [Math.cos(p[0] * R) * Math.cos(p[1] * R), Math.cos(p[0] * R) * Math.sin(p[1] * R), Math.sin(p[0] * R)]; };
  var A = v(a), B = v(b), w = Math.acos(A[0] * B[0] + A[1] * B[1] + A[2] * B[2]), out = [];
  for (var i = 0; i <= 60; i++) {
    var m = Math.sin((1 - i / 60) * w), n = Math.sin(i / 60 * w), q = [0, 1, 2].map(function (k) { return (A[k] * m + B[k] * n) / Math.sin(w); });
    out.push([Math.asin(q[2]) / R, Math.atan2(q[1], q[0]) / R]);
  }
  return out;
};
/* The one example shipment (invented). Each part of the journey says how the parcel travels:
   by = "plane", "ship", "truck", "train" or "bus". The icon and the words follow it.
   pts = [latitude, longitude]; each part starts where the last one ended. */
var EXAMPLE_START = .42; /* where on the journey it begins, from 0 to 1 */
var EXAMPLE_LEGS = [
  { by: "truck", pts: [[37.2, -80], [36.9, -76]] },
  { by: "ship", pts: [[36.9, -76], [39.5, -55], [40.3, -32], [38.7, -9.3]] },
  { by: "truck", pts: [[38.7, -9.3], [39.6, -5]] }
];
var trackMap = makeMap("#trackMap"), exLayer = null, exTimer = null;
/* the example on the map, moving from A to B. The label above the map stays while it shows */
function showExample(on) {
  clearInterval(exTimer);
  if (exLayer) { exLayer.remove(); exLayer = null; }
  $("#mapCap").hidden = on;
  if (!trackMap) return;
  trackMap.stop();
  if (!on) { trackMap.setView([28, 20], 2); return; }
  var f = EXAMPLE_START, pts = [], by = [], seg = -1, now = "";
  EXAMPLE_LEGS.forEach(function (leg) {
    var way = leg.by === "plane" ? flightPath(leg.pts[0], leg.pts[leg.pts.length - 1]) : leg.pts;
    if (!pts.length) pts.push(way[0]);
    way.slice(1).forEach(function (p) { pts.push(p); by.push(leg.by); });
  });
  var pin = function (html) { return L.divIcon({ className: "", html: html, iconSize: [34, 34], iconAnchor: [17, 17] }); };
  exLayer = L.layerGroup().addTo(trackMap);
  L.polyline(pts, { color: "#C2570B", weight: 3, dashArray: "6 8", interactive: false }).addTo(exLayer);
  var done = L.polyline([pts[0], pts[0]], { color: "#C2570B", weight: 5, interactive: false }).addTo(exLayer); /* the part already travelled */
  L.marker(pts[0], { icon: pin('<div class="map-pin ex-end">A</div>'), interactive: false }).addTo(exLayer);
  L.marker(pts[pts.length - 1], { icon: pin('<div class="map-pin ex-end">B</div>'), interactive: false }).addTo(exLayer);
  var parcel = L.marker(pts[0], { icon: pin('<div class="map-pin ex-pin"></div>'), interactive: false, zIndexOffset: 500 }).addTo(exLayer);
  var xy = pts.map(function (p) { return trackMap.project(p, 5); });
  var len = xy.slice(1).map(function (p, i) { return p.distanceTo(xy[i]); }), all = len.reduce(function (x, y) { return x + y; }, 0);
  var move = function () {
    var d = f * all, i = 0;
    while (i < len.length - 1 && d > len[i]) { d -= len[i]; i++; }
    var k = Math.min(1, d / len[i]), el = parcel.getElement();
    var at = trackMap.unproject(L.point(xy[i].x + (xy[i + 1].x - xy[i].x) * k, xy[i].y + (xy[i + 1].y - xy[i].y) * k), 5);
    parcel.setLatLng(at); done.setLatLngs(pts.slice(0, i + 1).concat([at]));
    if (!trackMap._animatingZoom) L.DomUtil.setPosition(el, trackMap.project(at).subtract(trackMap.getPixelOrigin()));
    if (seg === i) return;
    seg = i;
    if (by[i] !== now) { /* the transport changes: new icon and new words */
      now = by[i];
      el.querySelector(".ex-pin").innerHTML = ICONS[now];
      $$(".ex-by").forEach(function (b) { b.dataset.i18n = "by." + now; b.textContent = t("by." + now); });
    }
    faceVehicle(el, now, xy[i], xy[i + 1]);
  };
  move();
  /* go from the empty map to where the parcel is */
  if (reduce) trackMap.setView(parcel.getLatLng(), 4); else trackMap.flyTo(parcel.getLatLng(), 4, { duration: 2 });
  if (!reduce) exTimer = setInterval(function () { if (document.hidden) return; f += .1 * MAP_SPEED.parcel * 2 / all; if (f >= .98) f = .02; move(); }, 100);
}
var map = makeMap("#fleetMap");
if (map) {
  var START = { ship: .45, plane: .3, truck: .35 }; /* where on the trip each one begins */
  var layer = L.layerGroup().addTo(map), shownDay = null;

  /* put a vehicle at part f (0 to 1) of its trip, facing the way it travels */
  var place = function (a) {
    var d = a.f * a.total, i = 0;
    while (i < a.len.length - 1 && d > a.len[i]) { d -= a.len[i]; i++; }
    var p = a.xy[i], q = a.xy[i + 1], k = a.len[i] ? Math.min(1, d / a.len[i]) : 0;
    a.marker.setLatLng(map.unproject(L.point(p.x + (q.x - p.x) * k, p.y + (q.y - p.y) * k), 5));
    var el = a.marker.getElement(); if (!el) return;
    /* Leaflet rounds to whole dots, which looks jumpy at a slow speed, so set the exact spot */
    if (!map._animatingZoom) L.DomUtil.setPosition(el, map.project(a.marker.getLatLng()).subtract(map.getPixelOrigin()));
    if (a.seg === i) return;
    a.seg = i;
    faceVehicle(el, a.type, p, q);
  };
  var showRoutes = function () {
    shownDay = dayNumber();
    layer.clearLayers();
    mapAssets = todaysRoutes().map(function (r) {
      var pts = r.type === "plane" ? flightPath(r.pts[0], r.pts[1]) : r.pts;
      L.polyline(pts, { color: "#C2570B", weight: 2, dashArray: "6 8", opacity: .65 }).addTo(layer);
      var icon = L.divIcon({ className: "", html: '<div class="map-pin">' + ICONS[r.type] + "</div>", iconSize: [34, 34], iconAnchor: [17, 17] });
      var a = { id: r.id, type: r.type, lane: r.lane, eta: r.eta, f: START[r.type], seg: -1 };
      a.xy = pts.map(function (p) { return map.project(p, 5); });
      a.len = a.xy.slice(1).map(function (p, i) { return p.distanceTo(a.xy[i]); });
      a.total = a.len.reduce(function (x, y) { return x + y; }, 0);
      a.marker = L.marker(pts[0], { icon: icon }).addTo(layer);
      a.marker.bindPopup("");
      place(a);
      return a;
    });
    refreshMapPopups();
  };
  showRoutes();
  setInterval(function () { if (dayNumber() !== shownDay) showRoutes(); }, 60000);
  if (!reduce) setInterval(function () {
    if (document.hidden) return;
    mapAssets.forEach(function (a) { a.f += .1 * MAP_SPEED[a.type] * 8 / a.total; if (a.f >= 1) a.f = 0; place(a); });
  }, 100);
}

/* ---------- shared form container ----------
   Every form uses setUpForm. It checks the entries, shows what is missing,
   and swaps the form for a message after send. Nothing is sent or saved yet.

   To add a form:
   1. In the page, write <form id="myForm" novalidate> with fields that have an id,
      each inside <div class="fld">. Add "required" to the ones people must fill in.
   2. Add the message text to i18n.js, for example "soon.myform".
   3. Call setUpForm({ form: "#myForm", message: "soon.myform" }) below.

   Settings: form (which form), message (text shown after send),
   box (use a message box already on the page instead of making one),
   title (heading of the message). */
function problem(el) {
  if (el.type === "checkbox") return el.required && !el.checked ? "v.agree" : "";
  var v = el.value.trim();
  if (el.required && !v) return el.tagName === "SELECT" ? "v.pick" : "v.req";
  if (v && el.type === "email" && !/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(v)) return "v.email";
  if (v && el.type === "tel" && (!/^[+\d\s().-]+$/.test(v) || v.replace(/\D/g, "").length < 7)) return "v.tel";
  return "";
}
function errorLine(el) {
  var line = $("#" + el.id + "Err");
  if (line) return line;
  line = document.createElement("small"); line.className = "ferr"; line.id = el.id + "Err"; line.hidden = true;
  if (el.closest(".fld")) el.closest(".fld").appendChild(line); else el.form.insertAdjacentElement("afterend", line);
  return line;
}
function check(el) {
  var key = problem(el), msg = errorLine(el);
  msg.hidden = !key;
  if (key) { msg.dataset.i18n = key; msg.textContent = t(key); el.setAttribute("aria-invalid", "true"); el.setAttribute("aria-describedby", msg.id); }
  else { el.removeAttribute("aria-invalid"); el.removeAttribute("aria-describedby"); }
  return !key;
}
function messageBox(form, key, title) {
  var box = document.createElement("div");
  box.className = "fok"; box.id = form.id + "Done"; box.tabIndex = -1; box.hidden = true;
  box.innerHTML = '<div class="ic soon"><i class="fas fa-clock"></i></div><h3 data-i18n="' + title + '">' + t(title) + '</h3><p data-i18n="' + key + '">' + t(key) + '</p><button type="button" data-i18n="soon.back">' + t("soon.back") + "</button>";
  form.insertAdjacentElement("afterend", box);
  return box;
}
function setUpForm(o) {
  var form = $(o.form);
  if (!form) return;
  var done = o.box ? $(o.box) : messageBox(form, o.message, o.title || "soon.h"), again = done.querySelector("button");
  var fields = Array.prototype.slice.call(form.querySelectorAll("input,select,textarea"));
  fields.forEach(function (el) { ["input", "change"].forEach(function (ev) { el.addEventListener(ev, function () { if (el.getAttribute("aria-invalid")) check(el); }); }); });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var bad = fields.filter(function (el) { return !check(el); });
    if (bad.length) { bad[0].focus(); return; }
    /* send here: one place for every form */
    form.hidden = true; done.hidden = false; done.focus({ preventScroll: true });
    if (again) done.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
  });
  if (again) again.addEventListener("click", function () { done.hidden = true; form.hidden = false; fields[0].focus(); });
}
setUpForm({ form: "#quoteForm", message: "soon.quote" });
setUpForm({ form: "#messageForm", message: "soon.message" });
setUpForm({ form: "#partnerForm", message: "soon.partner" });
setUpForm({ form: "#bulForm", box: "#bulOk" });

/* a number in the address, from the box on the home page, is looked up straight away */
var askedCode = new URLSearchParams(window.location.search).get("code");
if ($("#shipInput") && askedCode) window.addEventListener("load", function () {
  $("#shipInput").value = askedCode.slice(0, 40);
  $("#shipForm button").click();
});

var wantMode = new URLSearchParams(window.location.search).get("mode");
if ($("#qMode") && wantMode && $$("#qMode option").some(function (o) { return o.value === wantMode; })) $("#qMode").value = wantMode;
var legalModal = $("#legalModal"), lastFocus = null;
function openLegal(k) {
  $("#legalTitle").textContent = t("legal." + k + ".h");
  $("#legalBody").textContent = t("legal." + k + ".p");
  lastFocus = document.activeElement;
  legalModal.hidden = false; document.body.classList.add("lock"); $("#legalX").focus();
}
function closeLegal() { legalModal.hidden = true; document.body.classList.remove("lock"); if (lastFocus && lastFocus.focus) lastFocus.focus(); }
$$("[data-legal]").forEach(function (b) { b.addEventListener("click", function () { openLegal(b.dataset.legal); }); });
$("#legalX").addEventListener("click", closeLegal);
$("#legalBg").addEventListener("click", closeLegal);
window.addEventListener("keydown", function (e) {
  if (e.key === "Escape") { if (!legalModal.hidden) closeLegal(); else if (!mmenu.hidden) setMenu(false); else closeLang(); }
});

/* ---------- hub clocks ---------- */
var clocks = [["#ckNYC", "America/New_York"], ["#ckRTM", "Europe/Amsterdam"], ["#ckSIN", "Asia/Singapore"], ["#ckPUS", "Asia/Seoul"]];
function tickClocks() {
  var now = new Date();
  clocks.forEach(function (c) {
    var el = $(c[0]); if (!el) return;
    try { el.textContent = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false, timeZone: c[1] }).format(now); }
    catch (e) { el.textContent = now.toTimeString().slice(0, 8); }
  });
}
tickClocks(); setInterval(tickClocks, 1000);

/* keep the time zone name right while a page stays open */
var shownZone = "";
function showZone() {
  var z = nyZone();
  if (z === shownZone) return;
  shownZone = z;
  if ($("#topZone")) $("#topZone").textContent = z;
  $$('[data-i18n="c.hours.v"]').forEach(function (el) { el.textContent = t("c.hours.v"); });
}
showZone(); setInterval(showZone, 60000);

/* ---------- tilt + magnetic ---------- */
if (fine && !reduce) {
  $$(".svc").forEach(function (card) {
    card.addEventListener("mouseenter", function () { card.style.transition = "transform .18s ease-out, box-shadow .3s ease, border-color .3s ease"; });
    card.addEventListener("mousemove", function (e) {
      var r = card.getBoundingClientRect();
      var rx = (e.clientY - r.top - r.height / 2) / 38, ry = (r.width / 2 - (e.clientX - r.left)) / 38;
      card.style.transform = "perspective(1000px) rotateX(" + rx.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg) translateY(-10px)";
    });
    card.addEventListener("mouseleave", function () { card.style.transition = ""; card.style.transform = ""; });
  });
  $$(".btn,.btn-q").forEach(function (btn) {
    btn.addEventListener("mousemove", function (e) {
      var r = btn.getBoundingClientRect();
      btn.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * .1).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * .1).toFixed(1) + "px)";
    });
    btn.addEventListener("mouseleave", function () { btn.style.transform = ""; });
  });
}

applyI18n();
})();
