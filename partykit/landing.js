(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Tune In: same scoring bands as the app (lib/spectrum.ts) ---------- */
  var rounds = [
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
    dial.setAttribute("aria-valuetext", n === 50 ? "Halfway between " + r[0] + " and " + r[1] : (n < 50 ? 100 - n : n) + "% towards " + (n < 50 ? r[0] : r[1]));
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
      $("verdict").textContent = "New clue. Where does it sit?";
      this.textContent = "Reveal the target";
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
    $("verdict").textContent = pts === 4 ? "Bullseye! 4 points. You two share a brain." : pts === 3 ? "So close. 3 points." : pts === 2 ? "On the edge. 2 points." : "Not even near. Blame the clue.";
    this.textContent = "Next clue";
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
      $("count").textContent = people ? "We are " + people : "How many?";
      $("less").disabled = people > 0 && people <= 2; $("more").disabled = people >= 16;
      $("surprise").disabled = !n;
      status.textContent = !people ? (n === 18 ? "All 18 games, each with its rules built in." : n + " games in that mood.") : n ? n + (n === 1 ? " game fits " : " games fit ") + people + " of you." : "Nothing fits that mix. Try another vibe or change the number of players.";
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
      status.textContent = "Tonight’s game: " + pick.dataset.name;
      pick.scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" });
    })();
  });
  render(false);
})();
