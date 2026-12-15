// Voice, sound effects and native features (reminders, back button).
import { Capacitor } from '@capacitor/core';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import { LocalNotifications } from '@capacitor/local-notifications';
import { App } from '@capacitor/app';

export const isNative = Capacitor.isNativePlatform();

// ---------------- Voice ----------------
let voiceCfg = { lang: 'en-US', rate: 'normal' };
let speakToken = 0;
export function setVoice(cfg) { voiceCfg = { ...voiceCfg, ...cfg }; }
const RATE = { gentle: 0.82, normal: 0.92 };

let webVoice = null;
function pickWebVoice() {
  if (!(window.speechSynthesis)) return null;
  const vs = speechSynthesis.getVoices();
  const same = vs.filter((v) => v.lang.replace('_', '-') === voiceCfg.lang);
  const pref = same.find((v) => /natural|neural|enhanced|premium|google/i.test(v.name)) || same[0] || vs.find((v) => v.lang.startsWith('en'));
  return pref || null;
}
if (window.speechSynthesis) speechSynthesis.onvoiceschanged = () => { webVoice = pickWebVoice(); };

export function stopSpeaking() {
  speakToken++;
  if (isNative) TextToSpeech.stop().catch(() => {});
  else if (window.speechSynthesis) speechSynthesis.cancel();
}

// Speaks and resolves when finished (or when interrupted by a newer line)
export function say(text) {
  if (!text) return Promise.resolve();
  if (window.__TT_FAST) return new Promise((r) => setTimeout(r, 40));
  const token = ++speakToken;
  const clean = text.replace(/[\u{1F300}-\u{1FAFF}☀-➿]/gu, '').trim();
  const rate = RATE[voiceCfg.rate] || 0.92;
  if (isNative) {
    return TextToSpeech.stop().catch(() => {}).then(() => TextToSpeech.speak({ text: clean, lang: voiceCfg.lang, rate, pitch: 1.08, volume: 1, category: 'playback' })).catch(() => {}).then(() => token);
  }
  if (!(window.speechSynthesis)) return new Promise((r) => setTimeout(r, 600 + clean.length * 45));
  return new Promise((resolve) => {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(clean);
    webVoice = webVoice || pickWebVoice();
    if (webVoice) u.voice = webVoice;
    u.lang = voiceCfg.lang; u.rate = rate; u.pitch = 1.08;
    let done = false; const fin = () => { if (!done) { done = true; resolve(token); } };
    u.onend = fin; u.onerror = fin;
    setTimeout(fin, 1500 + clean.length * 90); // safety net
    speechSynthesis.speak(u);
  });
}
export const currentToken = () => speakToken;

// ---------------- Sound effects (synthesised, no files needed) ----------------
let ctx = null; let sfxOn = true;
export function setSfx(on) { sfxOn = on; }
function ac() { if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (C) ctx = new C(); } if (ctx && ctx.state === 'suspended') ctx.resume(); return ctx; }
function tone(freq, dur, type = 'sine', vol = 0.18, when = 0, glideTo = null) {
  const c = ac(); if (!c || !sfxOn) return;
  const t = c.currentTime + when; const o = c.createOscillator(); const g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.05);
}
function noise(dur, vol = 0.2, when = 0, hp = 800) {
  const c = ac(); if (!c || !sfxOn) return;
  const t = c.currentTime + when; const b = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
  const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2;
  const s = c.createBufferSource(); s.buffer = b; const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp;
  const g = c.createGain(); g.gain.value = vol; s.connect(f).connect(g).connect(c.destination); s.start(t);
}
export const sfx = {
  tap: () => tone(660, 0.08, 'triangle', 0.12),
  pop: () => { tone(900, 0.09, 'sine', 0.22, 0, 300); noise(0.05, 0.08, 0, 2000); },
  good: () => { tone(784, 0.14, 'triangle', 0.16); tone(1047, 0.22, 'triangle', 0.16, 0.1); },
  soft: () => tone(330, 0.18, 'sine', 0.12, 0, 260),
  whoosh: () => noise(0.35, 0.12, 0, 1200),
  unlock: () => { tone(523, 0.12, 'triangle', 0.14); tone(659, 0.12, 'triangle', 0.14, 0.1); tone(784, 0.2, 'triangle', 0.14, 0.2); },
  tada: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.28, 'triangle', 0.15, i * 0.11)); },
  clap: () => noise(0.12, 0.35, 0, 1500),
  inst(name, k = 0) {
    const scale = [523, 587, 659, 784, 880, 1047];
    if (name === 'drum') { tone(120, 0.3, 'sine', 0.5, 0, 60); noise(0.08, 0.15, 0, 400); }
    else if (name === 'bell') { tone(1320, 0.9, 'sine', 0.18); tone(2640, 0.6, 'sine', 0.06); }
    else if (name === 'piano') tone(scale[k % scale.length], 0.6, 'triangle', 0.2);
    else if (name === 'trumpet') { tone(scale[k % 4] / 2, 0.4, 'sawtooth', 0.08); tone(scale[k % 4], 0.4, 'square', 0.03); }
    else if (name === 'guitar') { tone(scale[k % 5] / 2, 0.7, 'triangle', 0.18); tone(scale[k % 5], 0.5, 'sine', 0.05, 0.01); }
  },
};

// ---------------- Daily reminder ----------------
export async function scheduleReminder({ on, time, childName }) {
  if (!isNative) return { ok: false, reason: 'web' };
  try {
    await LocalNotifications.cancel({ notifications: [{ id: 1001 }] }).catch(() => {});
    if (!on) return { ok: true };
    const perm = await LocalNotifications.requestPermissions();
    if (perm.display !== 'granted') return { ok: false, reason: 'denied' };
    await LocalNotifications.createChannel({ id: 'daily', name: 'Daily adventure', description: 'Your daily chapter reminder', importance: 4 }).catch(() => {});
    const [h, m] = time.split(':').map(Number);
    await LocalNotifications.schedule({ notifications: [{
      id: 1001, channelId: 'daily',
      title: `Time for ${childName || 'your little one'}’s adventure! \u{1F31F}`,
      body: 'Today’s chapter is waiting on the trail. Keep your streak glowing \u{1F525}',
      schedule: { on: { hour: h, minute: m }, allowWhileIdle: true },
    }] });
    return { ok: true };
  } catch (e) { return { ok: false, reason: String(e) }; }
}

export function onBackButton(fn) { if (isNative) App.addListener('backButton', fn); }
export function exitApp() { if (isNative) App.exitApp(); }
