(function () {
  "use strict";
  document.documentElement.classList.add("js");
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- Phrase demo. Runs in the page; nothing typed is sent anywhere. ---------- */
  var lang = document.documentElement.lang.slice(0, 2);
  var L = {
    en: { loc: "en-US", cur: "USD", names: ["Shopping", "Bills", "Entertainment", "Transport", "Food", "Health", "Other"], of: " of ", days: ["today", "yesterday"], one: "Expense",
      bad: "Add an amount up to 5,000, for example “lunch 12.50”.", saved: "Saved “{n}”, {m}, {d}, in {c}. This demo runs in your browser and sends nothing." },
    es: { loc: "es-ES", cur: "EUR", names: ["Compras", "Facturas", "Entretenimiento", "Transporte", "Comida", "Salud", "Otros"], of: " de ", days: ["hoy", "ayer"], one: "Gasto",
      bad: "Añade un importe de hasta 5.000, por ejemplo «comida 12,50».", saved: "Guardado: «{n}», {m}, {d}, en {c}. Esta demo funciona en tu navegador y no envía nada." },
    pt: { loc: "pt-BR", cur: "BRL", names: ["Compras", "Contas", "Entretenimento", "Transporte", "Comida", "Saúde", "Outro"], of: " de ", days: ["hoje", "ontem"], one: "Despesa",
      bad: "Inclua um valor de até 5.000, por exemplo “almoço 32,50”.", saved: "Salvo: “{n}”, {m}, {d}, em {c}. Esta demonstração roda no seu navegador e não envia nada." },
    fr: { loc: "fr-FR", cur: "EUR", names: ["Achats", "Factures", "Loisirs", "Transports", "Alimentation", "Santé", "Autre"], of: " sur ", days: ["aujourd’hui", "hier"], one: "Dépense",
      bad: "Ajoutez un montant jusqu’à 5\u202f000, par exemple «\u00a0déjeuner 12,50\u00a0».", saved: "Enregistré\u00a0: «\u00a0{n}\u00a0», {m}, {d}, dans {c}. Cette démo fonctionne dans votre navigateur et n’envoie rien." }
  }[lang];
  var SCALE = lang === "pt" ? 5 : 1, BUDGET = lang === "pt" ? 750000 : 260000;
  var cats = [
    ["Shopping", "#b8833a", 10000, "shopping|clothes|shoes|shirt|book|gift|amazon|laptop|ropa|zapatos|libro|regalo|roupa|sapato|livro|presente|vêtements|chaussures|livre|cadeau"],
    ["Bills", "#3a7a8a", 8882, "bill|rent|water|power|electricity|internet|phone|insurance|alquiler|luz|agua|seguro|móvil|aluguel|água|celular|loyer|électricité|eau|assurance"],
    ["Entertainment", "#7a5a94", 5544, "cinema|movie|netflix|spotify|concert|game|theatre|cine|concierto|juego|show|jogo|cinéma|jeu"],
    ["Transport", "#4a6b8a", 3564, "taxi|uber|bus|train|metro|fuel|gas|parking|tren|gasolina|táxi|ônibus|trem|metrô|bus|essence|métro"],
    ["Food", "#b05c4a", 3453, "coffee|lunch|dinner|breakfast|pizza|burger|groceries|supermarket|beer|restaurant|tea|bread|café|cafe|comida|cena|desayuno|cerveza|pan|supermercado|almoço|jantar|cerveja|pão|padaria|mercado|déjeuner|dîner|pain|bière|courses|resto"],
    ["Health", "#3d8066", 2393, "pharmacy|doctor|dentist|gym|medicine|farmacia|gimnasio|médico|dentista|farmácia|academia|pharmacie|médecin|dentiste|sport"],
    ["Other", "#7a8080", 1900, ""]
  ];
  cats.forEach(function (c, i) { c[0] = L.names[i]; c[2] *= SCALE; });
  var money = function (c) { return (c / 100).toLocaleString(L.loc, { style: "currency", currency: L.cur, useGrouping: "always" }); };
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
    $("spent").textContent = money(sum) + L.of + money(BUDGET);
    $("bar").style.width = Math.min(100, sum / BUDGET * 100) + "%";
  }
  function parse(text) {
    var m = text.match(/\d+(?:[.,]\d{1,2})?(?!\d)/);
    if (!m) return null;
    var cents = Math.round(parseFloat(m[0].replace(",", ".")) * 100);
    if (!cents || cents > 500000) return null;
    var day = L.days[/\b(yesterday|ayer|ontem|hier)\b/i.test(text) ? 1 : 0];
    var name = text.replace(m[0], " ").replace(/\b(yesterday|today|ayer|hoy|ontem|hoje|hier|aujourd[’']hui)\b/gi, " ").replace(/R\$|[€$£]/g, " ").replace(/\s+/g, " ").trim();
    var words = name.toLowerCase().split(" ");
    var cat = cats.find(function (c) { return c[3] && c[3].split("|").some(function (k) { return words.indexOf(k) > -1 || words.indexOf(k + "s") > -1; }); }) || cats[6];
    return { cents: cents, day: day, name: name || L.one, cat: cat };
  }
  var busy;
  function save(text) {
    var e = parse(text);
    if (!e) { $("said").textContent = L.bad; return; }
    e.cat[2] += e.cents;
    draw();
    cats.forEach(function (c) { c.li.classList.remove("hit"); });
    e.cat.li.classList.add("hit");
    clearTimeout(busy);
    busy = setTimeout(function () { e.cat.li.classList.remove("hit"); }, 1100);
    $("said").textContent = L.saved.replace(/\{(\w)\}/g, function (_, k) { return { n: e.name, m: money(e.cents), d: e.day, c: e.cat[0] }[k]; });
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
