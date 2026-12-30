(function () {
  "use strict";
  /* One order, split in integer cents. Whatever the inputs, paid out must equal paid in. */
  var $ = function (id) { return document.getElementById(id); };
  var es = document.documentElement.lang === "es";
  var L = es
    ? { refund: "Reembolsado al cliente", seller: "Vendedor ", market: "Marketplace", fee: "Comisión de procesamiento", sum: ["Entran ", ". Salen ", ". Diferencia: "], pct: " %" }
    : { refund: "Refunded to shopper", seller: "Seller ", market: "Marketplace", fee: "Processing fee", sum: ["In ", ". Out ", ". Difference "], pct: "%" };
  var WEIGHTS = { 1: [1], 2: [0.62, 0.38], 3: [0.48, 0.32, 0.2] };
  var H = 420, GAP = 8, MIN = 58;
  var eur = function (c) { return (c / 100).toLocaleString(es ? "es-ES" : "en-US", { style: "currency", currency: "EUR" }); };

  function split(total, rate, n, refund) {
    var left = total, sellers = WEIGHTS[n].map(function (w, i) {
      var gross = i === n - 1 ? left : Math.round(total * w);
      left -= gross;
      return gross;
    });
    var fee = Math.round(total * 0.014) + 25, commission = 0;
    var rows = sellers.map(function (gross, i) {
      if (refund && i === n - 1) return { label: L.refund, cents: gross, color: "#ee1c25", back: true };
      var cut = Math.round(gross * rate / 100);
      commission += cut;
      return { label: L.seller + "ABC"[i], cents: gross - cut, color: ["#0a0a0b", "#3b3b40", "#6a6a71"][i] };
    });
    rows.push({ label: L.market, cents: commission - fee, color: "#9b9ba3" });
    rows.push({ label: L.fee, cents: fee, color: "#c9c9cf" });
    return rows;
  }

  function draw() {
    var n = +document.querySelector('input[name="sellers"]:checked').value;
    var button = $("refund");
    button.disabled = n === 1;
    if (n === 1) button.setAttribute("aria-pressed", "false");
    var refund = button.getAttribute("aria-pressed") === "true";
    var total = Math.round($("total").value * 100), rate = +$("rate").value;
    var rows = split(total, rate, n, refund);

    /* Left band is proportional; right slots have a minimum height so labels never collide. */
    var band = 250, y0 = (H - band) / 2, free = H - GAP * (rows.length - 1) - MIN * rows.length, y = 0, svg = "", list = "";
    rows.forEach(function (r) {
      var share = r.cents / total, slot = MIN + free * share, a = Math.max(2, band * share), mid = y + slot / 2;
      var t = mid - a / 2, b = mid + a / 2;
      svg += '<path fill="' + r.color + '" d="M0 ' + y0.toFixed(1) + "C50 " + y0.toFixed(1) + " 50 " + t.toFixed(1) + " 100 " + t.toFixed(1) + "V" + b.toFixed(1) + "C50 " + b.toFixed(1) + " 50 " + (y0 + band * share).toFixed(1) + " 0 " + (y0 + band * share).toFixed(1) + 'z"/>';
      list += '<li style="top:' + mid.toFixed(1) + 'px"' + (r.back ? ' class="back"' : "") + ">" + r.label + "<strong>" + eur(r.cents) + "</strong></li>";
      y0 += band * share;
      y += slot + GAP;
    });
    $("ribbons").innerHTML = svg;
    $("outs").innerHTML = list;
    $("oTotal").textContent = $("inAmt").textContent = eur(total);
    $("oRate").textContent = rate + L.pct;
    var out = rows.reduce(function (s, r) { return s + r.cents; }, 0);
    $("sum").textContent = L.sum[0] + eur(total) + L.sum[1] + eur(out) + L.sum[2] + eur(total - out) + ".";
  }
  ["total", "rate"].forEach(function (id) { $(id).addEventListener("input", draw); });
  document.querySelectorAll('input[name="sellers"]').forEach(function (r) { r.addEventListener("change", draw); });
  $("refund").addEventListener("click", function () {
    this.setAttribute("aria-pressed", this.getAttribute("aria-pressed") !== "true");
    draw();
  });
  draw();
})();
