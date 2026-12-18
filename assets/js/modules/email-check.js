// Validación propia del email (sin el globito del navegador): devuelve el aviso o ''
export function emailError(value) {
  const v = (value || '').trim();
  if (!v) return 'Escribí tu email para continuar.';
  if (v.indexOf('@') === -1) return 'Al email le falta el @. Por ejemplo: nombre@mail.com';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Ese email no parece válido. Revisalo y probá de nuevo.';
  return '';
}

// Muestra el aviso debajo del campo y lo marca como inválido; limpia solo al escribir
export function showEmailError(input, text) {
  let msg = input.parentNode.querySelector('.form-error');
  if (!msg) {
    msg = document.createElement('p');
    msg.className = 'form-error';
    msg.setAttribute('role', 'alert');
    input.insertAdjacentElement('afterend', msg);
  }
  msg.textContent = text;
  input.classList.add('is-invalid');
  input.setAttribute('aria-invalid', 'true');
  input.focus();
  input.addEventListener('input', () => {
    input.classList.remove('is-invalid');
    input.removeAttribute('aria-invalid');
    msg.remove();
  }, { once: true });
}

// Saca el aviso y la marca de inválido (cuando el email ya está bien)
export function clearEmailError(input) {
  input.classList.remove('is-invalid');
  input.removeAttribute('aria-invalid');
  const msg = input.parentNode.querySelector('.form-error');
  if (msg) msg.remove();
}
