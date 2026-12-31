/* Runs before the page is drawn: the saved light or dark colours, and a stand-in for a photo that doesn't load. */
(function () { try { document.documentElement.setAttribute("data-theme", localStorage.getItem("mf-theme") === "dark" ? "dark" : "light"); } catch (e) {} })();
document.addEventListener("error", function (e) {
  var el = e.target;
  if (el && el.tagName === "IMG" && !el.dataset.fbk) { el.dataset.fbk = "1"; el.src = "https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=1200&q=80"; }
}, true);
