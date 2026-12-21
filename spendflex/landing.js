(function () {
  "use strict";
  document.documentElement.classList.add("js");
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- Phrase demo. Runs in the page; nothing typed is sent anywhere. ---------- */
  var BUDGET = 260000;
  var cats = [
    ["Shopping", "#b8833a", 10000, "shopping|clothes|shoes|shirt|book|gift|amazon|laptop|ropa|zapatos|libro|regalo"],
    ["Bills", "#3a7a8a", 8882, "bill|rent|water|power|electricity|internet|phone|insurance|alquiler|luz|agua|seguro|móvil"],
    ["Entertainment", "#7a5a94", 5544, "cinema|movie|netflix|spotify|concert|game|theatre|cine|concierto|juego"],
    ["Transport", "#4a6b8a", 3564, "taxi|uber|bus|train|metro|fuel|gas|parking|tren|gasolina"],
    ["Food", "#b05c4a", 3453, "coffee|lunch|dinner|breakfast|pizza|burger|groceries|supermarket|beer|restaurant|tea|bread|café|cafe|comida|cena|desayuno|cerveza|pan|supermercado"],
    ["Health", "#3d8066", 2393, "pharmacy|doctor|dentist|gym|medicine|farmacia|gimnasio|médico|dentista"],
    ["Other", "#7a8080", 1900, ""]
  ];
  var money = function (c) { return (c < 0 ? "−$" : "$") + (Math.abs(c) / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  var R = 78, LEN = 2 * Math.PI * R, NS = "http://www.w3.org/2000/svg";
  cats.forEach(function (c) {
    var arc = document.createElementNS(NS, "circle");
    arc.setAttribute("cx", 100); arc.setAttribute("cy", 100); arc.setAttribute("r", R);
    arc.setAttribute("fill", "none"); arc.setAttribute("stroke", c[1]); arc.setAttribute("stroke-width", 36);
    $("donut").appendChild(arc);
    var li = document.createElement("li");
    li.innerHTML = '<i style="background:' + c[1] + '"></i>' + c[0] + "<b></b>";
    $("cats").appendChild(li);
    c.arc = arc; c.li = li;
  });
  function draw() {
    var sum = cats.reduce(function (s, c) { return s + c[2]; }, 0), at = 0;
    cats.forEach(function (c) {
      var len = c[2] / sum * LEN;
      c.arc.style.strokeDasharray = Math.max(0, len - 1.5) + " " + LEN;
      c.arc.style.strokeDashoffset = -at;
      c.li.lastChild.textContent = money(c[2]);
      at += len;
    });
    $("total").textContent = money(sum);
    $("left").textContent = money(BUDGET - sum);
    $("spent").textContent = money(sum) + " of " + money(BUDGET);
    $("bar").style.width = Math.min(100, sum / BUDGET * 100) + "%";
  }
  function parse(text) {
    var m = text.match(/\d+(?:[.,]\d{1,2})?(?!\d)/);
    if (!m) return null;
    var cents = Math.round(parseFloat(m[0].replace(",", ".")) * 100);
    if (!cents || cents > 500000) return null;
    var day = /\b(yesterday|ayer)\b/i.test(text) ? "yesterday" : "today";
    var name = text.replace(m[0], " ").replace(/\b(yesterday|today|ayer|hoy)\b/gi, " ").replace(/[€$£]/g, " ").replace(/\s+/g, " ").trim();
    var words = name.toLowerCase().split(" ");
    var cat = cats.find(function (c) { return c[3] && c[3].split("|").some(function (k) { return words.indexOf(k) > -1 || words.indexOf(k + "s") > -1; }); }) || cats[6];
    return { cents: cents, day: day, name: name || "Expense", cat: cat };
  }
  var busy;
  function save(text) {
    var e = parse(text);
    if (!e) { $("said").textContent = "Add an amount up to 5,000, for example “lunch 12.50”."; return; }
    e.cat[2] += e.cents;
    draw();
    cats.forEach(function (c) { c.li.classList.remove("hit"); });
    e.cat.li.classList.add("hit");
    clearTimeout(busy);
    busy = setTimeout(function () { e.cat.li.classList.remove("hit"); }, 1100);
    $("said").textContent = "Saved “" + e.name + "”, " + money(e.cents) + ", " + e.day + ", in " + e.cat[0] + ". This demo runs in your browser and sends nothing.";
    $("phrase").value = "";
  }
  $("entry").addEventListener("submit", function (ev) { ev.preventDefault(); save($("phrase").value || $("phrase").placeholder); });
  $("said").addEventListener("click", function (ev) {
    var t = ev.target.dataset && ev.target.dataset.try;
    if (t) { save(t); $("phrase").focus({ preventScroll: true }); }
  });
  draw();

  /* ---------- The phone follows the feature you are reading ---------- */
  var feats = [].slice.call(document.querySelectorAll(".feat")), shots = $("stage").children;
  function show(n) {
    feats.forEach(function (f, i) { f.classList.toggle("on", i === n); shots[i].classList.toggle("on", i === n); });
  }
  show(0);
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) show(feats.indexOf(e.target.parentNode)); });
    }, { rootMargin: "-38% 0px -42% 0px" });
    feats.forEach(function (f) { io.observe(f.querySelector("h3")); });
  }
})();
