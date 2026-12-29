/* NOEMA · capa de interacción de la home (v2): probador, perchero, hilo */
import { PRODUCTS } from './modules/admin-store.js';
import { money } from './modules/format.js';

const $ = (s, r = document) => r.querySelector(s);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const navH = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 76;
const desktop = () => innerWidth > 760;
/* probador y perchero quedan fijos también en celular, si la pantalla tiene alto suficiente */
const fijo = () => desktop() || (innerHeight >= 500 && CSS.supports('height', '100svh') && !matchMedia('(prefers-reduced-motion: reduce)').matches);
document.documentElement.classList.toggle('fijo', fijo());
addEventListener('resize', () => document.documentElement.classList.toggle('fijo', fijo()));

/* progreso de una sección alta con contenido fijo (0 al entrar, 1 al salir) */
function progress(section) {
  const r = section.getBoundingClientRect();
  const pinH = innerHeight - navH();
  const total = r.height - pinH;
  return total <= 0 ? 0 : clamp((navH() - r.top) / total);
}

/* ---------- probador ---------- */
const fit = $('.fit');
const panels = fit ? [...fit.querySelectorAll('.fit__p')] : [];
let fitIdx = 0;
function setPanel(i) {
  panels.forEach((p, k) => p.classList.toggle('is-on', k === i));
  fitIdx = i;
}
panels.forEach((p, k) => p.addEventListener('mouseenter', () => { if (desktop()) setPanel(k); }));
function updateFit() {
  if (!fit || !fijo()) return;
  const i = Math.min(panels.length - 1, Math.floor(progress(fit) * panels.length * 0.999));
  if (i !== fitIdx && !fit.matches(':hover')) setPanel(i);
  else if (i !== fitIdx && lastFit !== i) setPanel(i);
  lastFit = i;
}
let lastFit = 0;

/* ---------- perchero ---------- */
// prendas generadas YA colgadas de su percha (fondo transparente). 'hk' = alto del gancho / alto de la imagen;
// con eso todas las perchas se dibujan del mismo tamaño y cada prenda sale a su escala real
const RAIL_IDS = ['p6', 'p2', 'p5', 'p9', 'p12', 'p4', 'p19', 'p3', 'p20', 'p1'];
const HANG = {"p6":{"f":"trench-camel","a":0.4748,"hk":0.0863},"p2":{"f":"blazer-negro","a":0.7062,"hk":0.1164},"p5":{"f":"vestido-seda","a":0.4123,"hk":0.08},"p9":{"f":"blusa-seda","a":0.7035,"hk":0.1226},"p12":{"f":"cardigan-punto","a":0.6677,"hk":0.1282},"p4":{"f":"campera-bomber","a":0.7605,"hk":0.1253},"p19":{"f":"camisa-lino-beige","a":0.7572,"hk":0.1053},"p3":{"f":"sweater-grafito","a":0.7151,"hk":0.1259},"p20":{"f":"sweatshirt-marron","a":0.8074,"hk":0.128},"p1":{"f":"camisa-lino","a":0.7826,"hk":0.1167}};
const rail = $('.rail');
const track = $('#railTrack');
let railItems = [];
let railIdx = -1;
let swing = 0, swingT = 0, lastY = scrollY, raf = 0;
if (track) {
  const list = RAIL_IDS.filter((id) => HANG[id]).map((id) => PRODUCTS.find((p) => p.id === id)).filter(Boolean);
  track.innerHTML = list.map((p, i) => `
    <a class="rail__item" href="pages/tienda/producto.html?id=${p.id}" data-i="${i}" data-id="${p.id}" aria-label="${p.name}">
      <img class="rail__img" src="assets/img/products/hang/${HANG[p.id].f}.webp" alt="${p.name}" decoding="async">
    </a>`).join('');
  railItems = [...track.children];
  $('#railNum').innerHTML = `01 <small>/ ${String(list.length).padStart(2, '0')}</small>`;
  railItems.forEach((el, i) => el.addEventListener('mouseenter', () => {}));
  window.__railList = list;
}
/* todas las perchas miden lo mismo: el gancho tiene un alto fijo y cada prenda sale a la escala que le toca */
function fitHangers() {
  const P = innerHeight - navH();
  const maxH = desktop() ? P * 0.6 : fijo() ? Math.min(P * 0.46, innerWidth * 0.95) : innerWidth * 0.95;
  const ids = railItems.map((el) => el.dataset.id);
  const hook = Math.min(...ids.map((id) => maxH * HANG[id].hk));
  railItems.forEach((el, i) => {
    const m = HANG[ids[i]];
    const img = el.querySelector('.rail__img');
    const h = hook / m.hk;
    img.style.height = h.toFixed(1) + 'px';
    img.style.width = (h * m.a).toFixed(1) + 'px';
  });
  track.style.setProperty('--hook', hook.toFixed(1) + 'px');
}
if (railItems.length) {
  addEventListener('resize', fitHangers);
  fitHangers();
}
function setRail(i) {
  if (i === railIdx) return;
  railIdx = i;
  railItems.forEach((el, k) => el.classList.toggle('is-on', k === i));
  const p = window.__railList[i];
  $('#railNum').innerHTML = `${String(i + 1).padStart(2, '0')} <small>/ ${String(railItems.length).padStart(2, '0')}</small>`;
  $('#railName').textContent = p.name;
  $('#railMeta').textContent = `${p.color} · ${money(p.price)}`;
  $('#railGo').href = `pages/tienda/producto.html?id=${p.id}`;
}
function updateRail() {
  if (!rail || !railItems.length || !fijo()) return;
  const p = progress(rail);
  const n = railItems.length - 1;
  const ctr = (el) => el.offsetLeft + el.offsetWidth / 2;
  const f = p * n, i0 = Math.min(n - 1, Math.floor(f)), k = f - i0;
  const c = n === 0 ? ctr(railItems[0]) : ctr(railItems[i0]) * (1 - k) + ctr(railItems[i0 + 1]) * k;
  track.style.transform = `translate3d(${(innerWidth / 2 - c).toFixed(1)}px,0,0)`;
  setRail(Math.round(f));
  // las perchas se mecen con la velocidad del scroll
  const dy = scrollY - lastY; lastY = scrollY;
  swingT = clamp(-dy * 0.12, -9, 9);
  if (!raf) raf = requestAnimationFrame(tickSwing);
}
function tickSwing() {
  swing += (swingT - swing) * 0.12;
  swingT *= 0.9;
  railItems.forEach((el, i) => { el.style.rotate = `${(swing * (1 + (i % 3) * 0.12)).toFixed(2)}deg`; });
  raf = Math.abs(swing) > 0.02 || Math.abs(swingT) > 0.02 ? requestAnimationFrame(tickSwing) : 0;
}

/* ---------- hilo de la cápsula ---------- */
const promo = $('.promo');
const thread = $('#threadPath');
const capNum = $('#capNum');
let capShown = false;
function updatePromo() {
  if (!promo) return;
  const r = promo.getBoundingClientRect();
  const p = clamp((innerHeight * 0.9 - r.top) / (r.height + innerHeight * 0.3));
  if (thread) thread.style.strokeDashoffset = String(100 * (1 - clamp(p * 1.25)));
  if (capNum && !capShown && r.top < innerHeight * 0.6) {
    capShown = true;
    const t0 = performance.now();
    const step = (t) => {
      const k = clamp((t - t0) / 1400);
      capNum.textContent = String(Math.round(37 * (1 - Math.pow(1 - k, 3)))).padStart(3, '0');
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
}

function update() { updateFit(); updateRail(); updatePromo(); }
addEventListener('scroll', update, { passive: true });
addEventListener('resize', update);
addEventListener('load', update);
update();
