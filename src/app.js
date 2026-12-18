import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { BONES, EXTRA, VAGUE } from './bones.js';

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const show = (id, on) => $(id).classList.toggle('hide', !on);

/* ---------- Szene ---------- */
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setClearColor(0x000000, 0);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(32, 1, 0.01, 60);
const HOME = { pos: new THREE.Vector3(0.6, 1.1, 3.8), tgt: new THREE.Vector3(0, 0.88, 0) };
camera.position.copy(HOME.pos);
const controls = new OrbitControls(camera, canvas);
controls.target.copy(HOME.tgt);
controls.enableDamping = true;
controls.minDistance = 0.08;
controls.maxDistance = 7;

scene.add(new THREE.HemisphereLight('#ffffff', '#8a8478', 1.6));
const key = new THREE.DirectionalLight('#ffffff', 1.6); key.position.set(2, 3, 3); scene.add(key);
const back = new THREE.DirectionalLight('#ffffff', 0.6); back.position.set(-2, 1, -3); scene.add(back);

const BONE = '#e3dbcb', OTHER = '#cfd3d8', MARK = '#2f5bff', OK = '#16a34a', BAD = '#dc2626';
const meshes = [];

/* ---------- Antwort-Index ---------- */
const norm = s => s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/^(der|die|das|the|a|an)\s+/, '').replace(/[^a-z0-9]/g, '');
const keys = [];
function lev(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 9;
  const d = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = t; } }
  return d[b.length];
}
function match(raw) {
  const k = norm(raw); if (!k) return { list: [] };
  const tries = [k, k.replace(/^ossa?/, ''), k.replace(/knochen$/, '')].filter(Boolean);
  let best = 9, out = new Set();
  for (const t of tries) for (const e of keys) {
    const tol = t.length >= 9 ? 2 : t.length >= 5 ? 1 : 0;
    const d = e.k === t ? 0 : lev(t, e.k);
    if (d <= tol && d <= best) { if (d < best) { best = d; out = new Set(); } out.add(e.b); }
  }
  return { list: [...out], vague: out.size ? null : VAGUE[k] || VAGUE[k.replace(/n$/, '')] };
}

function setupBones(root) {
  root.traverse(o => {
    if (!o.isMesh) return;
    const base = o.name.replace(/_(L|R)$/, '');
    const extra = EXTRA.find(x => x.re.test(base));
    o.material = new THREE.MeshStandardMaterial({ color: BONE, roughness: 0.75 });
    o.userData = { base, extra };
    meshes.push(o);
  });
  for (const b of BONES) {
    b.tags = new Set(b.t.split(' '));
    b.meshes = meshes.filter(m => b.m.test(m.userData.base));
    for (const n of [...b.de, ...b.la, ...b.en]) {
      keys.push({ k: norm(n), b });
      const s = norm(n).replace(/^ossa?/, ''); if (s !== norm(n) && s.length > 3) keys.push({ k: s, b });
    }
  }
  const sorted = [...BONES].sort((a, b) => a.meshes.length - b.meshes.length);
  for (const m of meshes) m.userData.bone = sorted.find(b => b.meshes.includes(m)) || null;
}

/* ---------- Darstellung ---------- */
// marked: Meshes in Farbe, alle anderen halbdurchsichtig grau (oder normal, wenn nichts markiert)
function paint(marked = [], color = MARK) {
  const set = new Set(marked);
  for (const m of meshes) {
    const mat = m.material, on = set.has(m), dim = marked.length && !on;
    mat.color.set(on ? color : dim ? OTHER : BONE);
    const op = dim ? 0.22 : 1, tr = op < 1;
    mat.opacity = op;
    if (mat.transparent !== tr) { mat.transparent = tr; mat.depthWrite = !tr; mat.needsUpdate = true; }
  }
}

let fly = null;
function focusOn(list, min = 0.35) {
  if (!list?.length) return home();
  const box = new THREE.Box3(); list.forEach(m => box.expandByObject(m));
  const c = box.getCenter(new THREE.Vector3()), r = Math.max(box.getSize(new THREE.Vector3()).length() / 2, 0.02);
  const dir = camera.position.clone().sub(controls.target).normalize();
  const dist = Math.max(r / Math.sin(THREE.MathUtils.degToRad(camera.fov / 2)) * 1.8, min);
  startFly(c, c.clone().add(dir.multiplyScalar(dist)));
}
function home() { startFly(HOME.tgt, HOME.tgt.clone().add(camera.position.clone().sub(controls.target).setY(0).normalize().multiplyScalar(3.8)).setY(1.1)); }
function startFly(tgt, pos) { fly = { t0: performance.now(), d: 800, ft: controls.target.clone(), fp: camera.position.clone(), tt: tgt.clone(), tp: pos.clone() }; }

function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = w < 700 ? 42 : 32;
  // Bild nach oben schieben, damit die Karte unten nichts verdeckt
  camera.setViewOffset(w, h, 0, h * (w < 700 ? 0.2 : 0.1), w, h);
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();
function loop(now) {
  if (fly) {
    const t = Math.min((now - fly.t0) / fly.d, 1), e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
    controls.target.lerpVectors(fly.ft, fly.tt, e); camera.position.lerpVectors(fly.fp, fly.tp, e);
    if (t >= 1) fly = null;
  }
  controls.update();
  renderer.render(scene, camera);
  requestAnimationFrame(loop);
}

/* ---------- Quiz ---------- */
const REGIONS = [
  { name: 'Alle', ok: () => true },
  { name: 'Kopf', ok: b => b.tags.has('kopf') || b.tags.has('hals') },
  { name: 'Rumpf', ok: b => b.tags.has('ws') || b.tags.has('thorax') },
  { name: 'Arm & Hand', ok: b => b.tags.has('arm') || b.tags.has('hand') },
  { name: 'Becken, Bein & Fuß', ok: b => b.tags.has('becken') || b.tags.has('bein') || b.tags.has('fuss') },
];
// Einzelknochen, die man benennen kann (keine Sammelbegriffe, keine Teile, die nur Unterteile eines Meshes sind)
const SKIP = new Set(['ilium', 'ischium', 'pubis', 'manubrium', 'xiphoid']);
const pool = () => BONES.filter(b => !b.g && b.meshes.length && !SKIP.has(b.id) && REGIONS[q.region].ok(b));
const q = { region: 0, bag: [], target: null, ms: [], right: 0, total: 0, streak: 0, done: false };

$('regions').innerHTML = REGIONS.map((r, i) => `<button data-i="${i}" aria-pressed="${i === 0}">${r.name}</button>`).join('');
$('regions').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  q.region = +b.dataset.i; q.bag = [];
  $('regions').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
  nextBone();
});
function stat() {
  $('stat').innerHTML = q.total ? `<b>${q.right}</b> von ${q.total} richtig${q.streak > 1 ? ` · Serie ${q.streak}` : ''}` : '';
}
function nextBone() {
  if (!q.bag.length) { q.bag = pool().sort(() => Math.random() - 0.5); if (q.bag[0] === q.target && q.bag.length > 1) q.bag.push(q.bag.shift()); }
  const b = q.bag.shift();
  // Paarige Knochen: nur eine Seite markieren
  q.ms = oneSide(b.meshes, Math.random() < 0.5);
  q.target = b; q.done = false;
  show('ask', true); show('res', false);
  $('ans').value = ''; fb('');
  paint(q.ms); focusOn(q.ms, 0.28); stat();
  setTimeout(() => $('ans').focus({ preventScroll: true }), 50);
}
// Paarige Knochen (links/rechts): nur eine Körperseite markieren
function oneSide(ms, left = false) {
  if (!ms.every(m => /_(L|R)$/.test(m.name))) return ms;
  const side = ms.filter(m => m.name.endsWith(left ? '_L' : '_R'));
  return side.length ? side : ms;
}
function fb(t, cls = '') { $('fb').textContent = t; $('fb').className = cls; }
function check(raw) {
  const t = q.target, { list, vague } = match(raw);
  if (!list.length) return fb(vague || `„${raw}“ kenne ich nicht – Tippfehler?`, 'bad');
  const same = b => b.meshes.length === t.meshes.length && b.meshes.every(m => t.meshes.includes(m));
  if (list.some(same)) return result(true);
  if (list.some(b => b.g && t.meshes.every(m => b.meshes.includes(m)))) return fb('Richtige Gegend – geht es genauer?', 'bad');
  fb(`Nein, nicht ${list[0].de[0]}. Versuch es nochmal oder lass dir die Lösung zeigen.`, 'bad');
}
function result(ok) {
  if (q.done) return; q.done = true;
  q.total++; if (ok) { q.right++; q.streak++; } else q.streak = 0;
  const t = q.target;
  paint(q.ms, ok ? OK : BAD);
  const more = [...t.de.slice(1), ...t.la.slice(1)].slice(0, 3);
  $('resTxt').innerHTML = `<b>${esc(t.de[0])}</b><span>${esc(t.la[0])}</span><small>Englisch: ${esc(t.en[0])}${more.length ? ' · auch: ' + esc(more.join(', ')) : ''}</small>`;
  $('resMsg').textContent = ok ? 'Richtig!' : 'Das war die Lösung.';
  $('resMsg').style.color = ok ? 'var(--ok)' : 'var(--mut)';
  show('ask', false); show('res', true); stat();
  setTimeout(() => $('next').focus({ preventScroll: true }), 50);
}
$('form').addEventListener('submit', e => { e.preventDefault(); const v = $('ans').value.trim(); if (v && !q.done) { check(v); $('ans').select(); } });
$('skip').onclick = () => result(false);
$('next').onclick = nextBone;

/* ---------- Erkunden ---------- */
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
let mode = 'quiz', downAt = null;
function labelOf(m) {
  const b = m.userData.bone;
  if (b) return { de: b.de[0], la: b.la[0], en: b.en[0] };
  if (m.userData.extra) return { de: m.userData.extra.de, la: m.userData.extra.la, en: '' };
  return { de: m.userData.base.replace(/_/g, ' '), la: '', en: '' };
}
function pickAt(e) {
  const r = canvas.getBoundingClientRect();
  ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ptr, camera);
  const hits = ray.intersectObjects(meshes, false);
  return (hits.find(h => h.object.material.opacity > 0.5) || hits[0])?.object || null;
}
function exploreSelect(ms, b) {
  paint(ms); focusOn(ms, 0.3);
  const L = b ? { de: b.de[0], la: b.la[0], en: b.en[0] } : labelOf(ms[0]);
  $('expInfo').innerHTML = `<div class="ans"><b>${esc(L.de)}</b><span>${esc(L.la)}</span>${L.en ? `<small>Englisch: ${esc(L.en)}</small>` : ''}</div>`;
}
canvas.addEventListener('pointermove', e => {
  if (mode !== 'explore' || e.pointerType === 'touch') return;
  const m = pickAt(e);
  if (m) { const L = labelOf(m); $('tip').textContent = L.de + (L.la ? ' · ' + L.la : ''); $('tip').style.left = e.clientX + 'px'; $('tip').style.top = e.clientY + 'px'; }
  show('tip', !!m);
});
canvas.addEventListener('pointerleave', () => show('tip', false));
canvas.addEventListener('pointerdown', e => { downAt = [e.clientX, e.clientY]; });
canvas.addEventListener('pointerup', e => {
  if (mode !== 'explore' || !downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 6) return;
  const m = pickAt(e); if (!m) return;
  show('tip', false);
  exploreSelect([m], m.userData.bone);
});
$('expForm').addEventListener('submit', e => {
  e.preventDefault();
  const { list, vague } = match($('expQ').value);
  if (list.length) { const b = list.sort((a, c) => a.meshes.length - c.meshes.length)[0]; exploreSelect(oneSide(b.meshes), b); }
  else $('expInfo').innerHTML = `<p class="q" style="margin-top:0">Nicht gefunden</p><p style="margin:0 0 12px;color:var(--mut);font-size:14px">${esc(vague || 'Versuch es auf Deutsch, Latein oder Englisch.')}</p>`;
});
$('expReset').onclick = () => { paint(); home(); };

/* ---------- Modus ---------- */
function setMode(m) {
  mode = m;
  document.querySelectorAll('#modes button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m));
  window.claude?.hot?.snapshot?.(() => ({ mode }));
  show('quiz', m === 'quiz'); show('exp', m === 'explore'); show('tip', false);
  if (m === 'quiz') nextBone(); else { paint(); home(); }
}
$('modes').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setMode(b.dataset.m); });
$('infoBtn').onclick = () => show('info', true);
document.querySelectorAll('[data-info]').forEach(b => b.onclick = () => show('info', true));
$('infoClose').onclick = () => show('info', false);
$('info').addEventListener('click', e => { if (e.target.id === 'info') show('info', false); });
addEventListener('keydown', e => { if (e.key === 'Escape') show('info', false); });

/* ---------- Laden ---------- */
// Das Modell kommt als model.js (Base64), damit es auch ohne Webserver (Doppelklick) lädt.
function loadModelScript() {
  return new Promise((res, rej) => {
    if (window.SKELETON_GLB) return res(window.SKELETON_GLB);
    const s = document.createElement('script');
    s.src = 'model.js';
    s.onload = () => window.SKELETON_GLB ? res(window.SKELETON_GLB) : rej(new Error('model.js enthält kein Modell'));
    s.onerror = () => rej(new Error('model.js nicht gefunden'));
    document.body.appendChild(s);
  });
}
const boot = async data => {
  requestAnimationFrame(loop);
  try {
    $('ldBar').style.width = '30%';
    const b64 = await loadModelScript();
    $('ldBar').style.width = '70%';
    const bin = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
    const g = await new GLTFLoader().parseAsync(bin.buffer, '');
    setupBones(g.scene); scene.add(g.scene);
    $('loader').remove();
    setMode(data?.mode || 'quiz');
  } catch (err) {
    console.error(err);
    $('ldTxt').textContent = 'Fehler: ' + err.message;
  }
};
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data ?? {});
