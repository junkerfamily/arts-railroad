// All sound is made in the browser; there are no recordings.
let ac, master, noise, on = true, powered = true; const hum = {};
export function startSound() {
  if (ac) { ac.resume(); return; }
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
  ac = new C(); master = ac.createGain(); master.gain.value = on && powered ? .7 : 0; const comp = ac.createDynamicsCompressor(); master.connect(comp); comp.connect(ac.destination);
  noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const o = ac.createOscillator(), f = ac.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = 60; f.type = 'lowpass'; f.frequency.value = 190; hum.g = ac.createGain(); hum.g.gain.value = 0; o.connect(f); f.connect(hum.g); hum.g.connect(master); o.start();
}
export const setSound = v => { on = v; if (ac) master.gain.setTargetAtTime(v && powered ? .7 : 0, ac.currentTime, .08); };
// the master switch: a clunk, then everything winds down (or back up)
export function setPower(v) {
  if (v) powered = true; burst(420, 2, .09, .9); burst(1500, 3, .04, .5); powered = v; if (ac) { master.gain.cancelScheduledValues(ac.currentTime); master.gain.setTargetAtTime(v && on ? .7 : 0, ac.currentTime + (v ? 0 : .12), v ? .02 : .4); }
}
// nothing should drone on behind another browser tab
document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });
export const setHum = v => { if (ac) hum.g.gain.setTargetAtTime(v * .05, ac.currentTime, .3); };
function burst(freq, q, len, vol, type = 'bandpass') {
  if (!ac || !on || !powered || vol < .002) return; const t = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; f.type = type; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + len); s.connect(f); f.connect(g); g.connect(master); s.start(t, Math.random() * .5, len + .05);
}
export const chuff = v => burst(620, .7, .16, .22 * v);
export const clack = v => { burst(2100, 5, .045, .28 * v); setTimeout(() => burst(1700, 5, .045, .22 * v), 75); };
export function bell() {
  if (!ac || !on || !powered) return; for (const [k, at] of [[1, 0], [.8, .95]]) { const t = ac.currentTime + at; [[392, 1, 2.6], [784, .5, 1.8], [932, .35, 1.4], [1176, .22, .9], [196, .4, 2.8]].forEach(([hz, v, len]) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = hz; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.13 * v * k, t + .006); g.gain.exponentialRampToValueAtTime(.0005, t + len); o.connect(g); g.connect(master); o.start(t); o.stop(t + len + .1); }); }
}
export const click = () => burst(1500, 3, .04, .5);
export function whistle(kind) {
  if (!ac || !on || !powered) return; const t = ac.currentTime, diesel = kind === 'diesel', out = ac.createGain(), f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = diesel ? 1500 : 2600; out.connect(f); f.connect(master);
  const blow = (a, len) => { out.gain.setTargetAtTime(diesel ? .13 : .15, t + a, .04); out.gain.setTargetAtTime(0, t + a + len, .09); };
  out.gain.value = 0; blow(0, .55); blow(.85, 1.25);
  (diesel ? [277, 349, 415] : [523, 622, 784, 932]).forEach((hz, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = diesel ? 'sawtooth' : 'triangle'; o.frequency.setValueAtTime(hz * .96, t); o.frequency.linearRampToValueAtTime(hz, t + .12); o.frequency.setValueAtTime(hz, t + 1.9); o.frequency.linearRampToValueAtTime(hz * .93, t + 2.4); g.gain.value = .34 - i * .03; o.connect(g); g.connect(out); o.start(t); o.stop(t + 2.8); });
  if (!diesel) { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; s.loop = true; b.type = 'bandpass'; b.frequency.value = 1900; g.gain.value = .25; s.connect(b); b.connect(g); g.connect(out); s.start(t); s.stop(t + 2.8); }
}
