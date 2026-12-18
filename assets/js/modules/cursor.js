/* Cursor de NOEMA: una etiqueta colgante (como la que cuelga de una prenda).
   El hilo nace en la punta del mouse y la etiqueta se mece como un péndulo
   según qué tan rápido muevas el mouse. En lo que se puede tocar, la
   etiqueta cambia de texto. */
const SELECTOR = 'a,button,input,select,textarea,label,.tab,.pay-method,.product,.fit__p,.rail__item,.rt__card';

function labelFor(el) {
  if (!el) return 'NOEMA';
  const own = el.closest('[data-tag]');
  if (own) return own.getAttribute('data-tag');
  if (el.closest('input,textarea,select')) return 'Escribir';
  if (el.closest('[data-add],.btn--primary')) return 'Comprar';
  if (el.closest('.rail__item,.product,.collection')) return 'Ver prenda';
  if (el.closest('.rt__card')) return 'Mecer';
  if (el.closest('.icon-btn')) return 'Abrir';
  return 'Ir';
}

export function initCursor() {
  if (matchMedia('(pointer:coarse)').matches || !matchMedia('(hover:hover)').matches) return;
  document.getElementById('cursorDot')?.remove();
  document.getElementById('cursorRing')?.remove();
  const root = document.createElement('div');
  root.className = 'tagc';
  root.setAttribute('aria-hidden', 'true');
  root.innerHTML = '<i class="tagc__pin"></i><span class="tagc__sw"><span class="tagc__string"></span><span class="tagc__card"><svg class="tagc__bg" viewBox="0 0 96 54" aria-hidden="true"><path class="tc-shape" d="M16 1H80L95 16V53H1V16Z"/><path class="tc-stitch" d="M18 6H78L90 18V48H6V18Z"/><circle class="tc-hole" cx="48" cy="9" r="3.2"/></svg><img class="tagc__logo" src="assets/img/brand/logo.svg" alt=""><img class="tagc__logo tagc__logo--w" src="assets/img/brand/logo-white.svg" alt=""><span class="tagc__txt"></span></span></span>';
  document.body.appendChild(root);
  const sw = root.querySelector('.tagc__sw');
  const txt = root.querySelector('.tagc__txt');
  document.documentElement.classList.add('has-tagc');

  let mx = innerWidth / 2, my = innerHeight / 2, px = mx, a = 0, w = 0, shown = false, last = 'NOEMA';
  addEventListener('mousemove', (e) => {
    mx = e.clientX; my = e.clientY;
    if (!shown) { shown = true; root.classList.add('is-on'); px = mx; }
    root.classList.toggle('is-dark', !!e.target.closest('.footer, .promo__copy, .preloader, .admin-topbar'));
  }, { passive: true });
  document.addEventListener('mouseleave', () => { shown = false; root.classList.remove('is-on'); });
  document.addEventListener('mouseover', (e) => {
    const hit = e.target.closest(SELECTOR);
    const t = hit ? labelFor(e.target) : 'NOEMA';
    root.classList.toggle('is-hot', !!hit);
    if (t !== last) { txt.textContent = t; last = t; }
  });
  addEventListener('mousedown', () => root.classList.add('is-down'));
  addEventListener('mouseup', () => root.classList.remove('is-down'));

  const loop = () => {
    const ax = mx - px; px = mx;
    w += -a * 0.075 - ax * 0.22;
    w *= 0.9;
    a = Math.max(-62, Math.min(62, a + w));
    root.style.transform = `translate3d(${mx}px,${my}px,0)`;
    sw.style.transform = `rotate(${a.toFixed(2)}deg)`;
    requestAnimationFrame(loop);
  };
  loop();
}
