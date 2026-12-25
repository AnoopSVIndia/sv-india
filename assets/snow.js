/* Holiday effects (Christmas and New Year week): Santa cap on the header logo + falling snow.
   Runs until the end of 3 January 2027, then switches itself off.
   Snow: light canvas animation, never blocks clicks, pauses when the tab is hidden,
   and stays off for visitors who ask for reduced motion (the cap still shows). */
(function () {
  var END = new Date(2027, 0, 4); // off from 4 January 2027
  if (new Date() >= END) return;

  /* ---------- Santa cap on the "S" of every header logo ---------- */
  var HAT = '<svg viewBox="0 0 120 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
    '<defs><linearGradient id="svHatRed" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="#F0453A"/><stop offset=".55" stop-color="#D21F26"/><stop offset="1" stop-color="#9E1218"/></linearGradient>' +
    '<radialGradient id="svHatFur" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#E3E8EF"/></radialGradient></defs>' +
    // cone with the tip flopping over to the right
    '<path d="M16 76 C20 50 38 22 66 14 C84 9 100 14 106 30 C108 37 106 44 102 48 C98 38 90 32 82 34 C74 37 76 52 88 74 Z" fill="url(#svHatRed)"/>' +
    // soft highlight on the cone
    '<path d="M30 66 C34 46 46 30 62 23" stroke="#FF8A80" stroke-width="4" stroke-linecap="round" fill="none" opacity=".45"/>' +
    // fur band
    '<rect x="8" y="68" width="88" height="22" rx="11" fill="url(#svHatFur)" stroke="#CFD6DF" stroke-width="1.2"/>' +
    '<path d="M18 74 q4 -3 8 0 M40 72 q4 -3 8 0 M62 74 q4 -3 8 0 M80 72 q4 -3 8 0" stroke="#D5DCE5" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
    // pompom
    '<circle cx="104" cy="52" r="11" fill="url(#svHatFur)" stroke="#CFD6DF" stroke-width="1.2"/>' +
    '</svg>';
  function addHats() {
    var imgs = document.querySelectorAll('a.logo img, .logo img');
    for (var i = 0; i < imgs.length; i++) {
      var img = imgs[i], a = img.parentNode;
      if (a.querySelector('.sv-santa-hat')) continue;
      if (getComputedStyle(a).position === 'static') a.style.position = 'relative';
      var h = document.createElement('span');
      h.className = 'sv-santa-hat';
      h.innerHTML = HAT;
      a.appendChild(h);
    }
  }
  var css = document.createElement('style');
  // sizes are in "em" of the logo height, set from the image height below
  css.textContent = '.sv-santa-hat{position:absolute;pointer-events:none;z-index:2;line-height:0;' +
    'width:.56em;height:.467em;left:.103em;top:-.45em;transform:rotate(8deg) scaleX(-1);transform-origin:56.7% 90%;' +
    'filter:drop-shadow(0 1px 1px rgba(29,24,75,.25));}' +
    '.sv-santa-hat svg{width:100%;height:100%;display:block;}';
  document.head.appendChild(css);
  function sizeHats() {
    var hats = document.querySelectorAll('.sv-santa-hat');
    for (var i = 0; i < hats.length; i++) {
      var img = hats[i].parentNode.querySelector('img');
      if (img) hats[i].style.fontSize = (img.offsetHeight || 42) + 'px';
    }
  }
  function initHats() { addHats(); sizeHats(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initHats); else initHats();
  window.addEventListener('load', sizeHats);
  window.addEventListener('resize', sizeHats);

  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  function start() {
    var c = document.createElement('canvas');
    c.setAttribute('aria-hidden', 'true');
    c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2147483000;';
    document.body.appendChild(c);
    var ctx = c.getContext('2d'), W, H, dpr, flakes = [], rafId = 0, last = 0;

    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      c.width = W * dpr; c.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var want = Math.round(Math.min(W, 1600) / (W < 700 ? 18 : 12)); // ~40 on phones, ~130 on wide screens
      while (flakes.length < want) flakes.push(make(true));
      flakes.length = want;
    }
    function make(anyY) {
      var r = Math.random() * 2.6 + 1;
      return { x: Math.random() * W, y: anyY ? Math.random() * H : -10, r: r,
        vy: r * 0.35 + Math.random() * 0.5, sway: Math.random() * Math.PI * 2,
        sw: Math.random() * 0.012 + 0.004, o: Math.random() * 0.35 + 0.65,
        star: Math.random() < 0.22, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.02 };
    }
    // One loop only. Movement is scaled by real elapsed time (dt = 1 at 60 fps),
    // so the speed is the same on any screen and after switching tabs.
    function frame(now) {
      rafId = 0;
      var dt = last ? Math.min((now - last) / (1000 / 60), 3) : 1;
      last = now;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.sway += f.sw * dt; f.y += f.vy * dt; f.x += Math.sin(f.sway) * 0.5 * dt;
        if (f.y > H + 10) { flakes[i] = make(false); continue; }
        if (f.x > W + 10) f.x = -10; else if (f.x < -10) f.x = W + 10;
        if (f.star) { // six-armed snowflake
          f.rot += f.vr * dt; var L = f.r * 3.2;
          ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot);
          ctx.strokeStyle = 'rgba(150,190,235,' + f.o + ')'; ctx.lineWidth = 1.2; ctx.lineCap = 'round';
          ctx.shadowColor = 'rgba(255,255,255,.9)'; ctx.shadowBlur = 3;
          ctx.beginPath();
          for (var k = 0; k < 6; k++) {
            ctx.moveTo(0, 0); ctx.lineTo(0, -L);
            ctx.moveTo(0, -L * 0.55); ctx.lineTo(L * 0.25, -L * 0.8);
            ctx.moveTo(0, -L * 0.55); ctx.lineTo(-L * 0.25, -L * 0.8);
            ctx.rotate(Math.PI / 3);
          }
          ctx.stroke(); ctx.restore();
        } else { // soft round flake: white core with an icy-blue glow
          ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255,255,255,' + f.o + ')';
          ctx.shadowColor = 'rgba(120,170,230,.85)'; ctx.shadowBlur = 5;
          ctx.fill();
        }
      }
      rafId = requestAnimationFrame(frame);
    }
    function play() { if (!rafId) { last = 0; rafId = requestAnimationFrame(frame); } }
    function pause() { if (rafId) { cancelAnimationFrame(rafId); rafId = 0; } }
    size();
    window.addEventListener('resize', size);
    document.addEventListener('visibilitychange', function () { if (document.hidden) pause(); else play(); });
    play();
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
