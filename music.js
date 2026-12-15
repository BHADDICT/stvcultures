/* STEAVCULT background music — add <script src="music.js"></script> before </body> on any page that should play it.
   Browsers block sound until the visitor touches the page, so it starts on the first tap/click/key.
   The ♪ button turns it on/off, and the choice + position carry over between pages. */
(function(){
  var SRC = "./audio/offside.mp3", VOL = 0.55;
  var PREF = "steav_music", POS = "steav_music_pos";
  var off = false; try { off = localStorage.getItem(PREF) === "off"; } catch(e) {}

  var a = new Audio(SRC); a.loop = true; a.preload = "auto"; a.volume = VOL;
  try { var t = parseFloat(sessionStorage.getItem(POS)); if (t > 0) a.addEventListener("loadedmetadata", function(){ if (t < a.duration) a.currentTime = t; }, { once:true }); } catch(e) {}

  var st = document.createElement("style");
  st.textContent =
    ".sc-music{position:fixed;left:8px;bottom:calc(10px + env(safe-area-inset-bottom));z-index:95;display:grid;place-items:center;" +
    "width:34px;height:34px;padding:0;color:#f5e600;background:rgba(0,0,0,.6);" +
    "border:1px solid rgba(255,255,255,.25);border-radius:50%;backdrop-filter:blur(8px);cursor:pointer}" +
    ".sc-music:not(.on) i b{opacity:.45}" +
    ".sc-music:hover{border-color:#f5e600}" +
    ".sc-music i{display:flex;align-items:flex-end;gap:2px;height:11px}" +
    ".sc-music i b{width:2px;background:#f5e600;height:3px;border-radius:1px}" +
    ".sc-music.on i b{animation:scEq .9s ease-in-out infinite}" +
    ".sc-music.on i b:nth-child(2){animation-delay:.2s}.sc-music.on i b:nth-child(3){animation-delay:.4s}" +
    "@keyframes scEq{0%,100%{height:3px}50%{height:11px}}" +
    "@media print{.sc-music{display:none!important}}" +
    "@media (prefers-reduced-motion:reduce){.sc-music.on i b{animation:none;height:8px}}";
  document.head.appendChild(st);

  var btn = document.createElement("button");
  btn.type = "button"; btn.className = "sc-music";
  btn.innerHTML = '<i aria-hidden="true"><b></b><b></b><b></b></i>';
  function ui(){
    var playing = !a.paused;
    btn.classList.toggle("on", playing);
    btn.title = playing ? "Music on — tap to turn off" : "Music off — tap to turn on";
    btn.setAttribute("aria-label", playing ? "Turn music off" : "Turn music on");
    btn.setAttribute("aria-pressed", playing);
  }
  function play(){ var p = a.play(); if (p && p.then) p.then(ui, ui); else ui(); }
  function start(){ off = false; try { localStorage.setItem(PREF, "on"); } catch(e) {} play(); }
  function stop(){ off = true; try { localStorage.setItem(PREF, "off"); } catch(e) {} a.pause(); ui(); }
  btn.addEventListener("click", function(e){ e.stopPropagation(); a.paused ? start() : stop(); });
  a.addEventListener("play", ui); a.addEventListener("pause", ui);

  /* first touch anywhere starts it (unless the visitor turned it off) */
  function firstTouch(e){
    if (btn.contains(e.target)) { cleanup(); return; }
    cleanup(); if (!off) play();
  }
  function cleanup(){ ["pointerdown","keydown","touchend"].forEach(function(ev){ document.removeEventListener(ev, firstTouch, true); }); }
  ["pointerdown","keydown","touchend"].forEach(function(ev){ document.addEventListener(ev, firstTouch, true); });

  /* remember where we were so the next page carries on */
  function savePos(){ try { sessionStorage.setItem(POS, a.currentTime); } catch(e) {} }
  setInterval(function(){ if (!a.paused) savePos(); }, 1000);
  window.addEventListener("pagehide", savePos);
  document.addEventListener("visibilitychange", function(){ if (document.hidden) { if (!a.paused) { a._bg = true; a.pause(); } } else if (a._bg && !off) { a._bg = false; play(); } });

  function mount(){ document.body.appendChild(btn); ui(); if (!off) play(); }   /* play() works at once if the browser allows it */
  if (document.body) mount(); else document.addEventListener("DOMContentLoaded", mount);
})();
