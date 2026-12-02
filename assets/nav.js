// Products menu: opens on hover or click, closes on Escape or a click elsewhere
(function () {
  var m = document.querySelector(".menu"); if (!m) return;
  var b = m.querySelector(".menu-btn");
  function set(o) { m.classList.toggle("open", o); b.setAttribute("aria-expanded", o ? "true" : "false"); }
  b.addEventListener("click", function (e) { e.stopPropagation(); set(!m.classList.contains("open")); });
  document.addEventListener("click", function (e) { if (!m.contains(e.target)) set(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { set(false); b.focus(); } });
  m.addEventListener("mouseleave", function () { set(false); });
})();
