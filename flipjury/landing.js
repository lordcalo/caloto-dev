/* Flipjury landing: one playable round of the Scoreboard, and the wall of skins. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var T = {
    en: { act: ["Place it face down", "Flip them", "Next title"], down: "Both face down. Nobody can peek now.", ask: "Leo’s score is in, face down. Slide the stars to give yours.", stars: " out of 5 stars",
      same: "Same score, and nobody peeked.", step: "Half a star apart. You can barely tell.", close: "{g} stars apart. Nothing a rematch won’t fix.", one: "One star apart. Nothing a rematch won’t fix.", far: "{g} stars apart. Explain yourselves.",
      rounds: [["Nosferatu", "Film", "The sun came up before the end."], ["Chess", "Board game", "I fell asleep on my turn."], ["Don Quixote", "Book", "The windmills started it."], ["A Trip to the Moon", "Film", "Fifteen minutes. Take notes, everyone."]] },
    es: { act: ["Poner boca abajo", "Girarlas", "Otro título"], down: "Las dos boca abajo. Ya nadie puede mirar.", ask: "Leo ya ha puesto su nota, boca abajo. Desliza las estrellas para poner la tuya.", stars: " de 5 estrellas",
      same: "La misma nota, y sin miraros.", step: "Os separa media estrella. Casi ni se nota.", close: "Os separan {g} estrellas. Nada que no arregle una segunda vuelta.", one: "Os separa una estrella. Nada que no arregle una segunda vuelta.", far: "Os separan {g} estrellas. Explicaos.",
      rounds: [["Nosferatu", "Película", "Se me hizo de día."], ["Ajedrez", "Juego de mesa", "Me dormí en mi turno."], ["Don Quijote", "Libro", "Empezaron los molinos."], ["Viaje a la Luna", "Película", "Quince minutos. Tomad nota."]] },
    fr: { act: ["Poser face cachée", "Tout retourner", "Autre titre"], down: "Les deux face cachée. Plus personne ne peut regarder.", ask: "Leo a déjà mis sa note, face cachée. Faites glisser les étoiles pour mettre la vôtre.", stars: " étoiles sur 5",
      same: "La même note, et sans tricher.", step: "Une demi-étoile d’écart. Ça se voit à peine.", close: "{g} étoiles d’écart. Rien qu’une revanche ne puisse régler.", one: "Une étoile d’écart. Rien qu’une revanche ne puisse régler.", far: "{g} étoiles d’écart. Expliquez-vous.",
      rounds: [["Nosferatu", "Film", "Le jour s’est levé avant la fin."], ["Échecs", "Jeu de société", "J’ai dormi pendant mon tour."], ["Don Quichotte", "Livre", "Ce sont les moulins qui ont commencé."], ["Le Voyage dans la Lune", "Film", "Quinze minutes. Prenez des notes."]] },
    de: { act: ["Verdeckt ablegen", "Alle umdrehen", "Nächster Titel"], down: "Beide verdeckt. Jetzt kann keiner mehr spicken.", ask: "Leos Note liegt schon verdeckt da. Zieh an den Sternen, um deine zu geben.", stars: " von 5 Sternen",
      same: "Dieselbe Note, und ganz ohne Spicken.", step: "Ein halber Stern Abstand. Das merkt man kaum.", close: "{g} Sterne Abstand. Nichts, was eine Revanche nicht regelt.", one: "Ein Stern Abstand. Nichts, was eine Revanche nicht regelt.", far: "{g} Sterne Abstand. Das müsst ihr erklären.",
      rounds: [["Nosferatu", "Film", "Vor dem Ende wurde es hell."], ["Schach", "Brettspiel", "Ich bin bei meinem Zug eingeschlafen."], ["Don Quijote", "Buch", "Die Windmühlen haben angefangen."], ["Die Reise zum Mond", "Film", "Fünfzehn Minuten. Nehmt euch ein Beispiel."]] },
    it: { act: ["Copri il voto", "Girali", "Altro titolo"], down: "Coperti tutti e due. Ora nessuno può sbirciare.", ask: "Il voto di Leo c’è già, coperto. Fai scorrere le stelle per dare il tuo.", stars: " stelle su 5",
      same: "Stesso voto, e senza sbirciare.", step: "Mezza stella di distanza. Quasi non si nota.", close: "{g} stelle di distanza. Niente che una rivincita non risolva.", one: "Una stella di distanza. Niente che una rivincita non risolva.", far: "{g} stelle di distanza. Spiegatevi.",
      rounds: [["Nosferatu", "Film", "Ha fatto giorno prima della fine."], ["Scacchi", "Gioco da tavolo", "Al mio turno dormivo."], ["Don Chisciotte", "Libro", "Hanno cominciato i mulini."], ["Viaggio nella Luna", "Film", "Quindici minuti. Prendete appunti."]] },
    pt: { act: ["Virar para baixo", "Virar todas", "Outro título"], down: "As duas viradas para baixo. Agora ninguém espia.", ask: "A nota do Leo já está aí, virada para baixo. Deslize as estrelas para dar a sua.", stars: " de 5 estrelas",
      same: "Mesma nota, e ninguém espiou.", step: "Meia estrela de distância. Quase nem dá para notar.", close: "{g} estrelas de distância. Nada que uma revanche não resolva.", one: "Uma estrela de distância. Nada que uma revanche não resolva.", far: "{g} estrelas de distância. Podem se explicar.",
      rounds: [["Nosferatu", "Filme", "Amanheceu antes do fim."], ["Xadrez", "Jogo de tabuleiro", "Dormi na minha vez."], ["Dom Quixote", "Livro", "Os moinhos é que começaram."], ["Viagem à Lua", "Filme", "Quinze minutos. Anotem."]] }
  }[document.documentElement.lang.slice(0, 2)];
  var LEO = [4, 3, 10, 9]; // in half stars
  var round = $("round"), input = $("score"), turn = 0, step = 0, id = 0;
  var STAR = "M12 1.8l3.1 6.6 7.2.9-5.300 5 1.400 7.100L12 17.900l-6.400 3.500L7 14.300l-5.300-5 7.200-.9z";
  function stars(half) {
    var s = "";
    for (var i = 1; i <= 5; i++) {
      var f = Math.max(0, Math.min(1, half / 2 - i + 1)), g = "s" + (++id);
      s += '<svg viewBox="0 0 24 24"><defs><linearGradient id="' + g + '"><stop offset="' + f + '" stop-color="#14130f"/><stop offset="' + f + '" stop-color="#14130f" stop-opacity=".22"/></linearGradient></defs><path fill="url(#' + g + ')" d="' + STAR + '"/></svg>';
    }
    return s;
  }
  // The figure takes the widest cut of the typeface that fits its box, like in the app.
  var CAP = 0.676, TOP = 0.119;
  function place(el, text, x, h, w) {
    el.textContent = text;
    if (!text) return 0;
    var size = h / CAP, lo = 50, hi = 150;
    el.style.transform = "none";
    el.style.fontSize = size + "px";
    var width = function (k) { el.style.fontStretch = k + "%"; return el.getBoundingClientRect().width; };
    if (width(hi) > w) { for (var i = 0; i < 6; i++) { var mid = (lo + hi) / 2; if (width(mid) > w) hi = mid; else lo = mid; } hi = lo; }
    var got = width(hi), k = got > w ? w / got : 1;
    el.style.transform = k < 1 ? "scaleX(" + k + ")" : "none";
    el.style.left = x + "px";
    el.style.top = -size * TOP + "px";
    return got * k;
  }
  function figure(seat, half) {
    var box = seat.querySelector(".seat__score"), W = box.clientWidth, H = box.clientHeight, whole = Math.floor(half / 2), odd = half % 2;
    if (!W || !H) return;
    var main = place(box.children[0], whole ? String(whole) : "½", 0, H, odd && whole ? W * 0.66 : W * 0.9);
    place(box.children[1], odd && whole ? "½" : "", main + W * 0.02, H * 0.5, W * 0.32);
  }
  function text(half) { return (Math.floor(half / 2) || "") + (half % 2 ? "½" : ""); }
  function draw() {
    var mine = +input.value, r = T.rounds[turn];
    $("title").textContent = r[0]; $("kind").textContent = r[1];
    round.dataset.step = ["score", "down", "flip"][step];
    figure($("you"), mine);
    $("you").querySelector(".stars").innerHTML = stars(mine);
    input.setAttribute("aria-valuetext", text(mine) + T.stars);
    input.disabled = step > 0;
    if (step === 2) {
      figure($("leo"), LEO[turn]);
      $("leo").querySelector(".stars").innerHTML = stars(LEO[turn]);
    } else {
      $("leo").querySelectorAll(".seat__score > *").forEach(function (e) { e.textContent = ""; });
      $("leo").querySelector(".stars").innerHTML = "";
    }
    $("phrase").textContent = step === 2 ? r[2] : "";
    $("act").textContent = T.act[step];
    var d = Math.abs(mine - LEO[turn]);
    $("verdict").textContent = step === 0 ? T.ask : step === 1 ? T.down : (d === 0 ? T.same : d === 1 ? T.step : d === 2 ? T.one : d === 3 ? T.close : T.far).replace("{g}", text(d));
  }
  input.addEventListener("input", draw);
  $("act").addEventListener("click", function () {
    step++;
    if (step > 2) { step = 0; turn = (turn + 1) % LEO.length; input.value = 6; }
    draw();
  });
  addEventListener("resize", draw);
  draw();
  if (document.fonts) document.fonts.load('900 100px "Anybody"').then(draw, function () {});

  /* ---------- Skins ---------- */
  var skins = [].slice.call(document.querySelectorAll(".skin")), all = $("flipall");
  function sync() { all.setAttribute("aria-pressed", skins.every(function (s) { return s.getAttribute("aria-pressed") === "true"; })); }
  skins.forEach(function (s) {
    s.addEventListener("click", function () { s.setAttribute("aria-pressed", s.getAttribute("aria-pressed") !== "true"); sync(); });
  });
  all.addEventListener("click", function () {
    var to = all.getAttribute("aria-pressed") !== "true";
    skins.forEach(function (s, i) { setTimeout(function () { s.setAttribute("aria-pressed", to); }, i * 60); });
    all.setAttribute("aria-pressed", to);
  });
})();
