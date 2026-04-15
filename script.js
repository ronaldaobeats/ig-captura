// URLs configuradas
const GOOGLE_SHEETS_WEBHOOK = "https://script.google.com/macros/s/AKfycbyog3_h4c_Z1tKiZ718_C0eo2K6kbuuY_9WxixVnE8ZdF0VlGpbhzzdJK3QSU34MfpH/exec";
const RECEITA_URL = "https://69cfc80ebb42436a7c6ae497--receitabioma.netlify.app/";

// Hero load animation
setTimeout(() => {
  const hero = document.getElementById('hero');
  if (hero) hero.classList.add('loaded');
}, 80);

// Reveal on scroll
const observer = new IntersectionObserver((entries, obs) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      obs.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// ─── Contador ao vivo (cria urgência real) ───
let currentCount = 47;
function incrementCounter() {
  const variation = Math.random();
  if (variation > 0.65) {
    currentCount += 1;
    const el = document.getElementById('counter-display');
    if (el) el.textContent = currentCount;
  }
  setTimeout(incrementCounter, Math.random() * 18000 + 8000);
}
setTimeout(incrementCounter, 5000);

// ─── Popup estratégico ───
let popupAberto = false;
let formIniciado = false;

document.querySelectorAll('.form-card input').forEach(input => {
  input.addEventListener('focus', () => { formIniciado = true; });
});

setTimeout(() => {
  if (!formIniciado && !popupAberto) {
    const popup = document.getElementById('popupReceita');
    if (popup) {
      popup.classList.add('active');
      popupAberto = true;
    }
  }
}, 22000);

function fecharPopup() {
  const popup = document.getElementById('popupReceita');
  if (popup) popup.classList.remove('active');
}

// ─── Envio para Google Sheets ───
async function enviarParaGoogleSheets(dados) {
  try {
    await fetch(GOOGLE_SHEETS_WEBHOOK, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dados)
    });
    console.log('Lead enviado:', dados);
    return true;
  } catch (error) {
    console.error('Erro ao enviar:', error);
    return false;
  }
}

// ─── Enviar receita do popup ───
window.enviarReceita = async function() {
  const emailPopup = document.getElementById('email-receita').value.trim();
  if (!emailPopup.includes('@') || !emailPopup.includes('.')) {
    mostrarToast('Insira um e-mail válido.');
    return;
  }
  
  window.open(RECEITA_URL, '_blank');
  
  await enviarParaGoogleSheets({
    nome: "Popup Receita",
    email: emailPopup,
    whatsapp: "—",
    origem: "Popup Receita",
    data: new Date().toISOString()
  });
  
  fecharPopup();
  mostrarToast('Receita liberada na nova aba.');
  
  const emailField = document.getElementById('email');
  if (emailField) emailField.value = emailPopup;
};

// ─── Formulário principal ───
window.capturarLead = async function() {
  const nome = document.getElementById('nome').value.trim();
  const email = document.getElementById('email').value.trim();
  const whats = document.getElementById('whats').value.trim();

  if (!nome || !email || !whats) {
    mostrarToast('Preencha todos os campos.');
    return;
  }
  if (!email.includes('@') || !email.includes('.')) {
    mostrarToast('E-mail inválido.');
    return;
  }

  const btn = event.target;
  const originalText = btn.textContent;
  btn.textContent = 'Enviando…';
  btn.disabled = true;

  const enviado = await enviarParaGoogleSheets({
    nome: nome,
    email: email,
    whatsapp: whats,
    origem: "Formulário Principal",
    data: new Date().toISOString()
  });

  btn.textContent = originalText;
  btn.disabled = false;

  if (enviado) {
    mostrarToast('Candidatura recebida. Retorno em até 48h.');
    document.getElementById('nome').value = '';
    document.getElementById('email').value = '';
    document.getElementById('whats').value = '';
    formIniciado = true;
  } else {
    mostrarToast('Erro ao enviar. Tente novamente.');
  }
};

// ─── Toast notification ───
function mostrarToast(mensagem) {
  const toast = document.getElementById('toast');
  toast.textContent = mensagem;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 4000);
}