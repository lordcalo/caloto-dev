/* Language menu: remember an explicit choice and close when clicking away. */
(function () {
  "use strict";
  var menu = document.querySelector(".lang");
  if (!menu) return;
  menu.addEventListener("click", function (e) {
    var l = e.target.dataset && e.target.dataset.lang;
    if (l) try { localStorage.setItem("lang", l); } catch (_) {}
  });
  document.addEventListener("click", function (e) { if (!menu.contains(e.target)) menu.open = false; });
  menu.addEventListener("keydown", function (e) { if (e.key === "Escape") { menu.open = false; menu.querySelector("summary").focus(); } });
})();
