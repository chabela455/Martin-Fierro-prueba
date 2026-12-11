/* Martín Fierro: La última parada
   1) Recuerda el camino elegido (escondite / huida) durante todo el recorrido.
   2) Mantiene la música de fondo (solo audio de YouTube) entre páginas. */
(function () {
  var cuerpo = document.body;
  var pagina = cuerpo.dataset.pagina;
  var params = new URLSearchParams(location.search);

  // ---------- Camino recorrido ----------
  if (pagina === "inicio") {
    try { sessionStorage.removeItem("camino"); } catch (e) {}
  }
  var camino = null;
  if (pagina === "escondite" || pagina === "huida") camino = pagina;
  if (!camino) camino = params.get("camino");
  if (!camino) { try { camino = sessionStorage.getItem("camino"); } catch (e) {} }
  if (camino !== "escondite" && camino !== "huida") camino = null;

  if (camino) {
    try { sessionStorage.setItem("camino", camino); } catch (e) {}
    cuerpo.dataset.camino = camino;
    // El camino viaja también en la dirección, por si el navegador no guarda nada
    document.querySelectorAll("a[data-lleva-camino]").forEach(function (a) {
      var url = new URL(a.getAttribute("href"), location.href);
      url.searchParams.set("camino", camino);
      a.href = url.href;
    });
    document.querySelectorAll("a[data-volver-camino]").forEach(function (a) {
      a.href = camino + ".html";
    });
  } else if (pagina === "partida" || pagina === "decision" || pagina.indexOf("final") === 0) {
    cuerpo.dataset.camino = "escondite"; // llegada directa: se muestra una versión por defecto
  }

  // ---------- Música (solo audio) ----------
  var VIDEO = "0R4sVTzDxPQ";
  var boton = document.getElementById("musica");
  if (!boton || !document.getElementById("yt-audio")) return;

  var guardado = function (k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } };
  var player = null;

  function pintar(sonando) {
    boton.setAttribute("aria-pressed", sonando ? "true" : "false");
    boton.textContent = sonando ? "Silenciar la guitarra" : "Escuchar la guitarra";
  }
  pintar(false);

  window.onYouTubeIframeAPIReady = function () {
    var desde = parseFloat(guardado("musicaT")) || 0;
    player = new YT.Player("yt-audio", {
      width: "1", height: "1", videoId: VIDEO,
      playerVars: { autoplay: 0, controls: 0, loop: 1, playlist: VIDEO, playsinline: 1, start: Math.floor(desde) },
      events: {
        onReady: function () {
          player.setVolume(45);
          if (guardado("musica") === "on") { player.seekTo(desde, true); player.playVideo(); }
        },
        onStateChange: function (e) { pintar(e.data === YT.PlayerState.PLAYING); }
      }
    });
  };

  var api = document.createElement("script");
  api.src = "https://www.youtube.com/iframe_api";
  document.head.appendChild(api);

  boton.addEventListener("click", function () {
    if (!player || !player.getPlayerState) return;
    if (player.getPlayerState() === YT.PlayerState.PLAYING) {
      player.pauseVideo(); guardado("musica", "off");
    } else {
      player.playVideo(); guardado("musica", "on");
    }
  });

  function recordarTiempo() {
    if (player && player.getCurrentTime) guardado("musicaT", String(player.getCurrentTime()));
  }
  setInterval(recordarTiempo, 1000);
  window.addEventListener("pagehide", recordarTiempo);
})();
