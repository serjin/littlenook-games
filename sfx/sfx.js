// Little Nook shared sound effects (recorded CC0 sounds by Kenney, www.kenney.nl)
const SFX = (() => {
  const names = ['place','pick','pop','star','done','open','nope','drop','toggle','sparkle'];
  const base = (document.currentScript && document.currentScript.src) ? document.currentScript.src.replace(/sfx\.js.*$/, '') : '../sfx/';
  let ctx = null, buf = {}, on = false, loading = null;
  try { on = localStorage.getItem('ln_sound2') === 'on'; } catch (e) {}  // 12/29 Jin: sound OFF by default
  function load() {
    if (loading) return loading;
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return Promise.resolve(); }
    loading = Promise.all(names.map(n => fetch(base + n + '.mp3').then(r => r.arrayBuffer())
      .then(a => new Promise(res => ctx.decodeAudioData(a, b => { buf[n] = b; res(); }, () => res()))).catch(() => {})));
    return loading;
  }
  function unlock() { load(); if (ctx && ctx.state === 'suspended') ctx.resume(); }
  window.addEventListener('pointerdown', unlock, { passive: true });
  function play(n, vol = 0.6, rate) {
    if (!on || !ctx || !buf[n]) return;
    try {
      const s = ctx.createBufferSource(), g = ctx.createGain();
      s.buffer = buf[n]; s.playbackRate.value = rate || (0.94 + Math.random() * 0.12);
      g.gain.value = vol; s.connect(g); g.connect(ctx.destination); s.start();
    } catch (e) {}
  }
  return {
    play,
    get on() { return on; },
    toggle() { on = !on; try { localStorage.setItem('ln_sound2', on ? 'on' : 'off'); } catch (e) {} if (on) { unlock(); setTimeout(() => play('toggle'), 60); } return on; }
  };
})();
