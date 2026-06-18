/* =========================================================
   script.js — Validaciones y lógica del formulario
========================================================= */

// ── Referencias al DOM ────────────────────────────────────
const form       = document.getElementById('registroForm');
const btnSubmit  = document.getElementById('btnSubmit');
const toast      = document.getElementById('toast');
const togglePass = document.getElementById('togglePass');
const passInput  = document.getElementById('password');
const strengthFill  = document.getElementById('strengthFill');
const strengthLabel = document.getElementById('strengthLabel');

// ── Reglas de validación por campo ───────────────────────
const RULES = {
  nombre: {
    validate(val) {
      if (!val.trim())           return 'El nombre es obligatorio.';
      if (val.trim().length < 3) return 'Debe tener al menos 3 caracteres.';
      if (!/^[a-zA-ZÀ-ÿ\s'-]+$/.test(val)) return 'Solo se permiten letras y espacios.';
      return null;
    }
  },
  email: {
    validate(val) {
      if (!val.trim())           return 'El correo es obligatorio.';
      const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!re.test(val))         return 'Ingresa un correo válido.';
      return null;
    }
  },
  telefono: {
    validate(val) {
      if (!val.trim())           return 'El teléfono es obligatorio.';
      const digits = val.replace(/\D/g, '');
      if (digits.length < 7)    return 'Debe tener al menos 7 dígitos.';
      if (digits.length > 15)   return 'No puede tener más de 15 dígitos.';
      return null;
    }
  },
  password: {
    validate(val) {
      if (!val)                  return 'La contraseña es obligatoria.';
      if (val.length < 8)        return 'Debe tener al menos 8 caracteres.';
      return null;
    }
  },
  fecha: {
    validate(val) {
      if (!val) return 'Selecciona tu fecha de nacimiento.';
      const dob  = new Date(val);
      const today = new Date();
      let age = today.getFullYear() - dob.getFullYear();
      const m = today.getMonth() - dob.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;
      if (age < 13) return 'Debes tener al menos 13 años.';
      if (age > 120) return 'Ingresa una fecha válida.';
      return null;
    }
  },
  terminos: {
    validate(_, el) {
      if (!el.checked) return 'Debes aceptar los términos para continuar.';
      return null;
    }
  }
};

// ── Mostrar / limpiar error en un campo ──────────────────
function setError(fieldId, message) {
  const wrap  = document.getElementById(`field-${fieldId}`);
  const errEl = wrap.querySelector('.field__error');
  if (message) {
    wrap.classList.add('has-error');
    wrap.classList.remove('is-valid');
    errEl.textContent = message;
  } else {
    wrap.classList.remove('has-error');
    wrap.classList.add('is-valid');
    errEl.textContent = '';
  }
}

function clearState(fieldId) {
  const wrap  = document.getElementById(`field-${fieldId}`);
  const errEl = wrap.querySelector('.field__error');
  wrap.classList.remove('has-error', 'is-valid');
  errEl.textContent = '';
}

// ── Validar un campo individual ───────────────────────────
function validateField(id) {
  const rule = RULES[id];
  if (!rule) return true;
  const el  = document.getElementById(id);
  const val = el.type === 'checkbox' ? '' : el.value;
  const msg = rule.validate(val, el);
  setError(id, msg);
  return msg === null;
}

// ── Fuerza de contraseña ──────────────────────────────────
function updateStrength(val) {
  let level = 0;
  let label = '';

  if (val.length >= 8) level++;
  if (/[A-Z]/.test(val) && /[0-9]/.test(val)) level++;
  if (/[^A-Za-z0-9]/.test(val)) level++;

  if (val.length === 0) {
    label = '';
    strengthFill.removeAttribute('data-level');
    strengthFill.style.width = '0';
  } else {
    const labels = ['', 'Débil', 'Media', 'Fuerte'];
    label = labels[level] || 'Débil';
    strengthFill.setAttribute('data-level', Math.max(level, 1));
  }

  strengthLabel.textContent = label;
}

// ── Toggle visibilidad contraseña ─────────────────────────
togglePass.addEventListener('click', () => {
  const isPass = passInput.type === 'password';
  passInput.type = isPass ? 'text' : 'password';
  // Cambiar icono: ojo abierto ↔ ojo tachado
  document.getElementById('iconEye').innerHTML = isPass
    ? `<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>`
    : `<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>`;
  togglePass.setAttribute('aria-label', isPass ? 'Ocultar contraseña' : 'Mostrar contraseña');
});

// ── Validación en tiempo real (blur + input) ──────────────
Object.keys(RULES).forEach(id => {
  const el = document.getElementById(id);
  if (!el) return;

  // Limpiar estado al empezar a escribir
  el.addEventListener('input', () => {
    clearState(id);
    if (id === 'password') updateStrength(el.value);
  });

  // Validar al salir del campo
  el.addEventListener('blur', () => {
    if (el.value !== '' || el.type === 'checkbox') {
      validateField(id);
    }
  });

  // Checkbox: validar al cambiar
  if (el.type === 'checkbox') {
    el.addEventListener('change', () => validateField(id));
  }
});

// ── Submit ────────────────────────────────────────────────
form.addEventListener('submit', (e) => {
  e.preventDefault();

  // Validar todos los campos
  const fields  = Object.keys(RULES);
  const results = fields.map(validateField);
  const allOk   = results.every(Boolean);

  if (!allOk) {
    // Enfocar el primer campo con error
    const firstErrorId = fields[results.indexOf(false)];
    const firstErrorEl = document.getElementById(firstErrorId);
    if (firstErrorEl) firstErrorEl.focus();
    return;
  }

  // Simular envío
  btnSubmit.disabled = true;
  btnSubmit.textContent = 'Creando cuenta…';

  setTimeout(() => {
    showToast();
    form.reset();
    // Limpiar estados visuales
    fields.forEach(id => clearState(id));
    strengthFill.removeAttribute('data-level');
    strengthFill.style.width = '0';
    strengthLabel.textContent = '';
    btnSubmit.disabled = false;
    btnSubmit.textContent = 'Crear cuenta';
  }, 1200);
});

// ── Toast de confirmación ─────────────────────────────────
function showToast() {
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3500);
}