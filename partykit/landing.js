(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  var es = document.documentElement.lang === "es";
  var L = es ? {
    half: function (r) { return "A medio camino entre " + r[0] + " y " + r[1]; }, near: " % hacia ",
    fresh: "Nueva pista. ¿Dónde la pones?", reveal: "Ver la diana", next: "Otra pista",
    verdict: { 4: "¡En el centro! 4 puntos. Compartís cerebro.", 3: "Casi. 3 puntos.", 2: "Por los pelos. 2 puntos.", 0: "Ni de lejos. La culpa, de la pista." },
    count: function (n) { return n ? "Somos " + n : "¿Cuántos sois?"; }, all: "Los 18 juegos, cada uno con sus reglas incluidas.",
    mood: function (n) { return n === 1 ? "1 juego de ese estilo." : n + " juegos de ese estilo."; },
    fit: function (n, p) { return n === 1 ? "1 juego encaja con " + p + " personas." : n + " juegos encajan con " + p + " personas."; },
    none: "Nada encaja con esa mezcla. Prueba otro ambiente o cambia el número de jugadores.", tonight: "Hoy toca: "
  } : {
    half: function (r) { return "Halfway between " + r[0] + " and " + r[1]; }, near: "% towards ",
    fresh: "New clue. Where does it sit?", reveal: "Reveal the target", next: "Next clue",
    verdict: { 4: "Bullseye! 4 points. You two share a brain.", 3: "So close. 3 points.", 2: "On the edge. 2 points.", 0: "Not even near. Blame the clue." },
    count: function (n) { return n ? "We are " + n : "How many?"; }, all: "All 18 games, each with its rules built in.",
    mood: function (n) { return n === 1 ? "1 game in that mood." : n + " games in that mood."; },
    fit: function (n, p) { return n + (n === 1 ? " game fits " : " games fit ") + p + " of you."; },
    none: "Nothing fits that mix. Try another vibe or change the number of players.", tonight: "Tonight’s game: "
  };

  /* ---------- Tune In: same scoring bands as the app (lib/spectrum.ts) ---------- */
  var rounds = es ? [
    ["Barato", "Caro", "Bocadillo de aeropuerto", 76],
    ["Tranquilo", "Caótico", "El grupo de WhatsApp eligiendo restaurante", 91],
    ["Peligroso", "Seguro", "Tu padre subido a una escalera", 21],
    ["Frío", "Caliente", "El café que se te olvidó", 36],
    ["Sencillo", "Complicado", "Doblar una sábana bajera", 82],
    ["Aburrido", "Emocionante", "Ver aparcar a otro", 44],
    ["Silencioso", "Ruidoso", "Abrir patatas en el cine", 68]
  ] : [
    ["Cheap", "Expensive", "Airport sandwich", 76],
    ["Calm", "Chaotic", "A group chat picking a restaurant", 91],
    ["Dangerous", "Safe", "Dad on a ladder", 21],
    ["Cold", "Hot", "Tea you forgot about", 36],
    ["Simple", "Complicated", "Folding a fitted sheet", 82],
    ["Boring", "Exciting", "Watching someone else park", 44],
    ["Quiet", "Loud", "Opening crisps in a cinema", 68]
  ];
  var bands = [[13, 2, "#fde68a"], [8, 3, "#fb923c"], [3, 4, "#e11d48"]];
  var round = 0, pos = 50, open = false;
  var dial = $("dial"), needle = $("needle"), game = $("tune");

  function pt(p, r) {
    var a = Math.PI * (1 - p / 100);
    return (500 + r * Math.cos(a)).toFixed(1) + " " + (500 - r * Math.sin(a)).toFixed(1);
  }
  var ticks = "";
  for (var t = 10; t < 100; t += 10) ticks += '<path d="M' + pt(t, 470) + "L" + pt(t, t === 50 ? 436 : 450) + '"/>';
  $("ticks").innerHTML = ticks;

  function set(p, glide) {
    if (open) return;
    pos = Math.max(0, Math.min(100, p));
    needle.classList.toggle("glide", !!glide);
    needle.style.transform = "rotate(" + (pos - 50) * 1.8 + "deg)";
    var r = rounds[round], n = Math.round(pos);
    dial.setAttribute("aria-valuenow", n);
    dial.setAttribute("aria-valuetext", n === 50 ? L.half(r) : (n < 50 ? 100 - n : n) + L.near + (n < 50 ? r[0] : r[1]));
  }
  function fromEvent(e) {
    var b = dial.getBoundingClientRect(), k = b.width / 1000;
    var x = e.clientX - (b.left + 500 * k), y = Math.max(0, b.top + 500 * k - e.clientY);
    return 100 - Math.atan2(y, x) / Math.PI * 100;
  }
  var grab = $("grab");
  grab.addEventListener("pointerdown", function (e) { grab.setPointerCapture(e.pointerId); e.preventDefault(); dial.focus({ preventScroll: true }); });
  grab.addEventListener("pointermove", function (e) { if (grab.hasPointerCapture(e.pointerId)) set(fromEvent(e)); });
  dial.addEventListener("click", function (e) { if (e.target !== grab) set(fromEvent(e), true); });
  dial.addEventListener("keydown", function (e) {
    var step = { ArrowLeft: -2, ArrowDown: -2, ArrowRight: 2, ArrowUp: 2, PageDown: -10, PageUp: 10, Home: -100, End: 100 }[e.key];
    if (step) { e.preventDefault(); set(pos + step, true); }
    else if (e.key === "Enter") { e.preventDefault(); $("reveal").click(); }
  });
  $("reveal").addEventListener("click", function () {
    if (open) {
      open = false;
      game.classList.remove("revealed");
      round = (round + 1) % rounds.length;
      var r = rounds[round];
      $("left").textContent = r[0]; $("right").textContent = r[1]; $("clue").textContent = r[2];
      $("score").textContent = "?";
      $("verdict").textContent = L.fresh;
      this.textContent = L.reveal;
      set(50, true);
      return;
    }
    var target = rounds[round][3], off = Math.abs(pos - target), pts = 0;
    $("bands").innerHTML = bands.map(function (b) {
      return '<path fill="' + b[2] + '" d="M500 500L' + pt(target - b[0], 700) + "L" + pt(target + b[0], 700) + 'z"/>';
    }).join("");
    bands.forEach(function (b) { if (off <= b[0]) pts = b[1]; });
    open = true;
    game.classList.add("revealed");
    $("score").textContent = pts ? "+" + pts : "0";
    $("verdict").textContent = L.verdict[pts];
    this.textContent = L.next;
  });

  /* ---------- Game finder ---------- */
  var people = 0, tag = "", spinning = false;
  var cards = [].slice.call(document.querySelectorAll(".game"));
  var status = $("status"), grid = $("grid");
  $("finder").hidden = false;

  function fits(c) {
    return (!people || (people >= +c.dataset.min && people <= +c.dataset.max)) && (!tag || c.dataset.tags.split(" ").indexOf(tag) > -1);
  }
  function render(animate) {
    var paint = function () {
      var n = 0;
      cards.forEach(function (c) { c.hidden = !fits(c); c.classList.remove("lit"); if (!c.hidden) n++; });
      $("count").textContent = L.count(people);
      $("less").disabled = people > 0 && people <= 2; $("more").disabled = people >= 16;
      $("surprise").disabled = !n;
      status.textContent = !people ? (n === 18 ? L.all : L.mood(n)) : n ? L.fit(n, people) : L.none;
    };
    if (animate && document.startViewTransition && !calm) document.startViewTransition(paint); else paint();
  }
  function count(d) { return function () { if (!spinning) { people = people ? Math.max(2, Math.min(16, people + d)) : 4; render(true); } }; }
  $("less").addEventListener("click", count(-1));
  $("more").addEventListener("click", count(1));
  document.querySelectorAll(".chips button").forEach(function (b, _, all) {
    b.addEventListener("click", function () {
      if (spinning) return;
      tag = b.dataset.tag;
      all.forEach(function (o) { o.setAttribute("aria-pressed", o === b); });
      render(true);
    });
  });
  $("surprise").addEventListener("click", function () {
    var pool = cards.filter(fits);
    if (spinning || !pool.length) return;
    spinning = true;
    var pick = pool[Math.floor(Math.random() * pool.length)], hops = calm ? 0 : 11, last;
    (function hop() {
      if (last) last.classList.remove("lit");
      last = hops ? pool[Math.floor(Math.random() * pool.length)] : pick;
      last.classList.add("lit");
      if (hops--> 0) return setTimeout(hop, 60 + (11 - hops) * 14);
      spinning = false;
      status.textContent = L.tonight + pick.dataset.name;
      pick.scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" });
    })();
  });
  render(false);
})();
