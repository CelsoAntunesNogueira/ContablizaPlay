/* ═══════════════════════════════════════════
   GAME.JS — Lógica principal do jogo
═══════════════════════════════════════════ */

/* ──────────────────────────────────────
   1. ESTADO DO JOGO
────────────────────────────────────── */
const estado = {
  ramo:          '',
  nomeEmpresa:   '',
  capitalSocial: '',
};

/* ──────────────────────────────────────
   2. NAVEGAÇÃO ENTRE TELAS
────────────────────────────────────── */
let telaAtual = 'tela-menu';

/**
 * Troca a tela visível com animação de slide.
 * @param {string} novaTelaId  id do elemento .tela de destino
 */
function irPara(novaTelaId) {
  const telaAntiga = document.getElementById(telaAtual);
  const novaTela   = document.getElementById(novaTelaId);

  if (!telaAntiga || !novaTela) return;

  // Anima saída da tela antiga
  telaAntiga.classList.remove('ativa');
  telaAntiga.classList.add('saindo');
  setTimeout(() => telaAntiga.classList.remove('saindo'), 350);

  // Mostra nova tela
  novaTela.classList.add('ativa');
  telaAtual = novaTelaId;

  // Callbacks de entrada
  const callbacks = {
    'tela-nome-empresa':       onEntrarNomeEmpresa,
    'tela-perfeito':           onEntrarPerfeito,
    'tela-explicacao-capital': onEntrarExplicacaoCapital,
  };
  if (callbacks[novaTelaId]) callbacks[novaTelaId]();
}

/* ──────────────────────────────────────
   3. MENU — NOVO JOGO
────────────────────────────────────── */
document.getElementById('btn-novo-jogo').addEventListener('click', () => {
  // Reseta o estado
  estado.ramo          = '';
  estado.nomeEmpresa   = '';
  estado.capitalSocial = '';

  // Limpa seleções visuais
  document.querySelectorAll('.choice-bubble').forEach(b => b.classList.remove('selected'));
  document.getElementById('btn-confirmar-ramo').style.display    = 'none';
  document.getElementById('btn-confirmar-capital').style.display = 'none';

  const inputNome = document.getElementById('input-nome');
  if (inputNome) inputNome.value = '';

  gerarParticulasMenu();
  irPara('tela-intro1');
});

/* ──────────────────────────────────────
   4. ESCOLHA DO RAMO
────────────────────────────────────── */
/**
 * @param {string} ramo  'motos' | 'chocolates'
 * @param {HTMLElement} el  elemento clicado
 */
function selecionarRamo(ramo, el) {
  document.getElementById('choice-motos').classList.remove('selected');
  document.getElementById('choice-chocolates').classList.remove('selected');

  el.classList.add('selected');
  estado.ramo = ramo;

  const btn = document.getElementById('btn-confirmar-ramo');
  btn.style.display   = 'block';
  btn.style.animation = 'none';
  void btn.offsetWidth; // reflow para reiniciar animação
  btn.style.animation = 'fadeUp 0.4s both';
}

/* ──────────────────────────────────────
   5. NOME DA EMPRESA
────────────────────────────────────── */
function onEntrarNomeEmpresa() {
  const badge = document.getElementById('ramo-selecionado-badge');
  badge.textContent    = _labelRamo(estado.ramo);
  badge.style.animation = 'none';
  void badge.offsetWidth;
  badge.style.animation = 'bubblePop 0.5s cubic-bezier(0.34,1.56,0.64,1) both';
}

/** Atualiza preview em tempo real e habilita o botão confirmar */
function atualizarPreviewNome() {
  const val       = document.getElementById('input-nome').value.trim();
  const btn       = document.getElementById('btn-confirmar-nome');
  const prevWrap  = document.getElementById('preview-nome');
  const prevText  = document.getElementById('preview-nome-text');

  if (val.length > 0) {
    btn.style.opacity      = '1';
    btn.style.pointerEvents = 'auto';
    prevWrap.style.opacity  = '1';
    prevText.textContent    = val;
  } else {
    btn.style.opacity       = '0.5';
    btn.style.pointerEvents = 'none';
    prevWrap.style.opacity  = '0';
  }
}

/** Salva o nome e avança para "Perfeito!" */
function confirmarNome() {
  const val = document.getElementById('input-nome').value.trim();
  if (!val) return;
  estado.nomeEmpresa = val;
  irPara('tela-perfeito');
}

/* ──────────────────────────────────────
   6. TELA PERFEITO
────────────────────────────────────── */
function onEntrarPerfeito() {
  document.getElementById('perfeito-ramo').textContent = _labelRamo(estado.ramo);
  document.getElementById('perfeito-nome').textContent = 'Nome: ' + estado.nomeEmpresa;
  lancarConfetti();
}

/* ──────────────────────────────────────
   7. CAPITAL SOCIAL
────────────────────────────────────── */
/**
 * @param {string} valor  '5000' | '10000' | '25000' | '50000'
 * @param {HTMLElement} el
 */
function selecionarCapital(valor, el) {
  ['cap-5000', 'cap-10000', 'cap-25000', 'cap-50000'].forEach(id => {
    document.getElementById(id).classList.remove('selected');
  });

  el.classList.add('selected');
  estado.capitalSocial = valor;

  const btn = document.getElementById('btn-confirmar-capital');
  btn.style.display   = 'block';
  btn.style.animation = 'none';
  void btn.offsetWidth;
  btn.style.animation = 'fadeUp 0.4s both';
}

/* ──────────────────────────────────────
   8. EXPLICAÇÃO DO CAPITAL SOCIAL
────────────────────────────────────── */
function onEntrarExplicacaoCapital() {
  const fmt = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 0,
  });

  document.getElementById('resumo-ramo').textContent    = _labelRamo(estado.ramo);
  document.getElementById('resumo-nome').textContent    = estado.nomeEmpresa;
  document.getElementById('resumo-capital').textContent = fmt.format(Number(estado.capitalSocial));
}

/* ──────────────────────────────────────
   9. EFEITOS VISUAIS
────────────────────────────────────── */

/** Chuva de confetti ao chegar em "Perfeito!" */
function lancarConfetti() {
  const container = document.getElementById('confetti-container');
  container.innerHTML = '';

  const cores = ['#F5C842', '#2ABFA0', '#FF6B35', '#4ECDC4', '#FF8C30', '#fff'];

  for (let i = 0; i < 42; i++) {
    const el   = document.createElement('div');
    const tam  = Math.random() * 12 + 6;
    const oval = Math.random() > 0.5;

    el.style.cssText = `
      position: absolute;
      width: ${tam}px;
      height: ${oval ? tam * 0.4 : tam}px;
      background: ${cores[Math.floor(Math.random() * cores.length)]};
      border-radius: ${oval ? '2px' : '50%'};
      left: ${Math.random() * 100}%;
      top: -20px;
      opacity: 1;
      transform: rotate(${Math.random() * 360}deg);
      animation: confettiFall ${1.5 + Math.random() * 1.5}s ${Math.random() * 0.8}s ease-in forwards;
    `;
    container.appendChild(el);
  }
}

/** Partículas flutuantes no menu */
function gerarParticulasMenu() {
  const container = document.getElementById('particles-menu');
  container.innerHTML = '';

  const cores = ['#FFE033', '#FF8C30', '#20c4a0', '#ff6040', '#fff'];

  for (let i = 0; i < 14; i++) {
    const el   = document.createElement('div');
    el.className = 'particle';
    const tam  = Math.random() * 8 + 4;

    el.style.cssText = `
      width: ${tam}px;
      height: ${tam}px;
      left: ${Math.random() * 90 + 5}%;
      bottom: ${Math.random() * 30}%;
      background: ${cores[Math.floor(Math.random() * cores.length)]};
      animation-duration: ${Math.random() * 3 + 2}s;
      animation-delay: ${Math.random() * 4}s;
    `;
    container.appendChild(el);
  }
}

/* ──────────────────────────────────────
   10. HELPERS
────────────────────────────────────── */

/** Retorna label formatado do ramo selecionado */
function _labelRamo(ramo) {
  return ramo === 'motos'
    ? '🏍️ Aluguel de Motos'
    : '🍫 Loja de Chocolates';
}

/* ──────────────────────────────────────
   11. INICIALIZAÇÃO
────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  gerarParticulasMenu();
});

/* ═══════════════════════════════════════════
   MASCOTS.JS — SVGs dos personagens injetados
   dinamicamente nas divs .mascot
═══════════════════════════════════════════ */

/**
 * SVG base do Contábi (calculadora animada).
 * Cada variante troca apenas o braço/pose.
 */

const MASCOT_SVGS = {

  /* ── Acenando (menu) ── */
  acenando: `
    <svg viewBox="0 0 160 220" xmlns="http://www.w3.org/2000/svg">
      <!-- Corpo -->
      <rect x="20" y="30" width="120" height="140" rx="20" fill="#F5C842" stroke="#C89010" stroke-width="4"/>
      <rect x="30" y="40" width="100" height="120" rx="16" fill="#2ABFA0" stroke="#1A9080" stroke-width="3"/>
      <!-- Tela/face -->
      <rect x="38" y="48" width="84" height="68" rx="10" fill="#1A8870" stroke="#0E6050" stroke-width="2"/>
      <!-- Olho esquerdo -->
      <circle cx="65" cy="74" r="17" fill="white" opacity=".9"/>
      <circle cx="65" cy="74" r="10" fill="#4bcfee" opacity=".8"/>
      <circle cx="65" cy="74" r="5"  fill="#111"/>
      <circle cx="61" cy="70" r="2"  fill="white"/>
      <circle cx="65" cy="74" r="17" fill="none" stroke="#222" stroke-width="3.5"/>
      <!-- Olho direito -->
      <circle cx="95" cy="74" r="17" fill="white" opacity=".9"/>
      <circle cx="95" cy="74" r="10" fill="#4bcfee" opacity=".8"/>
      <circle cx="95" cy="74" r="5"  fill="#111"/>
      <circle cx="91" cy="70" r="2"  fill="white"/>
      <circle cx="95" cy="74" r="17" fill="none" stroke="#222" stroke-width="3.5"/>
      <!-- Armação dos óculos -->
      <path d="M82 74 Q86 74 78 74" fill="none" stroke="#222" stroke-width="3.5" stroke-linecap="round"/>
      <!-- Sorriso -->
      <path d="M58 100 Q80 116 102 100" fill="none" stroke="#222" stroke-width="3.5" stroke-linecap="round"/>
      <!-- Bochechas -->
      <ellipse cx="50" cy="103" rx="7" ry="4.5" fill="#ff8888" opacity=".5"/>
      <ellipse cx="110" cy="103" rx="7" ry="4.5" fill="#ff8888" opacity=".5"/>
      <!-- Teclas -->
      <circle cx="50" cy="133" r="5" fill="#1A7060" stroke="#0E5040" stroke-width="1.5"/>
      <circle cx="65" cy="133" r="5" fill="#1A7060" stroke="#0E5040" stroke-width="1.5"/>
      <circle cx="80" cy="133" r="5" fill="#1A7060" stroke="#0E5040" stroke-width="1.5"/>
      <circle cx="95" cy="133" r="5" fill="#1A7060" stroke="#0E5040" stroke-width="1.5"/>
      <circle cx="110" cy="133" r="5" fill="#1A7060" stroke="#0E5040" stroke-width="1.5"/>
      <circle cx="50" cy="148" r="5" fill="#1A7060" stroke="#0E5040" stroke-width="1.5"/>
      <circle cx="65" cy="148" r="5" fill="#1A7060" stroke="#0E5040" stroke-width="1.5"/>
      <circle cx="80" cy="148" r="5" fill="#1A7060" stroke="#0E5040" stroke-width="1.5"/>
      <circle cx="95" cy="148" r="5" fill="#1A7060" stroke="#0E5040" stroke-width="1.5"/>
      <circle cx="110" cy="148" r="5" fill="#F5C842" stroke="#C89010" stroke-width="1.5"/>
      <!-- Braço esquerdo (acenando) -->
      <path d="M20 78 Q-8 58 -18 38" fill="none" stroke="#F5C842" stroke-width="18" stroke-linecap="round"/>
      <circle cx="-18" cy="38" r="9" fill="#F5C842" stroke="#C89010" stroke-width="2"/>
      <path d="M-12 30 Q-6 20 -6 16"   fill="none" stroke="#F5C842" stroke-width="8" stroke-linecap="round"/>
      <path d="M-20 28 Q-16 16 -16 12" fill="none" stroke="#F5C842" stroke-width="8" stroke-linecap="round"/>
      <path d="M-27 33 Q-27 20 -25 16" fill="none" stroke="#F5C842" stroke-width="8" stroke-linecap="round"/>
      <!-- Braço direito -->
      <path d="M140 88 Q158 98 160 118" fill="none" stroke="#F5C842" stroke-width="18" stroke-linecap="round"/>
      <!-- Pernas -->
      <rect x="44" y="163" width="27" height="44" rx="13" fill="#1A9080" stroke="#0E6050" stroke-width="3"/>
      <rect x="86" y="163" width="27" height="44" rx="13" fill="#1A9080" stroke="#0E6050" stroke-width="3"/>
      <!-- Pés -->
      <ellipse cx="57"  cy="207" rx="17" ry="9" fill="#F5C842" stroke="#C89010" stroke-width="3"/>
      <ellipse cx="99"  cy="207" rx="17" ry="9" fill="#F5C842" stroke="#C89010" stroke-width="3"/>
      <!-- Sombra -->
      <ellipse cx="80" cy="216" rx="52" ry="7" fill="rgba(0,0,0,.2)"/>
    </svg>`,

  /* ── Polegar para cima ── */
  polegar: `
    <svg viewBox="0 0 180 240" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="90" cy="232" rx="58" ry="8" fill="rgba(0,0,0,.25)"/>
      <rect x="26" y="34" width="128" height="148" rx="22" fill="#F5C842" stroke="#C89010" stroke-width="4.5"/>
      <rect x="36" y="44" width="108" height="128" rx="18" fill="#2ABFA0" stroke="#1A9080" stroke-width="3"/>
      <rect x="44" y="52" width="92" height="74" rx="12" fill="#1A8870" stroke="#0E6050" stroke-width="2"/>
      <circle cx="72" cy="80" r="18" fill="white" opacity=".9"/>
      <circle cx="72" cy="80" r="11" fill="#4bcfee" opacity=".8"/>
      <circle cx="72" cy="80" r="6"  fill="#111"/>
      <circle cx="68" cy="76" r="2.5" fill="white"/>
      <circle cx="72" cy="80" r="18" fill="none" stroke="#222" stroke-width="4"/>
      <circle cx="108" cy="80" r="18" fill="white" opacity=".9"/>
      <circle cx="108" cy="80" r="11" fill="#4bcfee" opacity=".8"/>
      <circle cx="108" cy="80" r="6"  fill="#111"/>
      <circle cx="104" cy="76" r="2.5" fill="white"/>
      <circle cx="108" cy="80" r="18" fill="none" stroke="#222" stroke-width="4"/>
      <path d="M86 80 Q90 80 94 80" fill="none" stroke="#222" stroke-width="4" stroke-linecap="round"/>
      <path d="M64 108 Q90 126 116 108" fill="none" stroke="#222" stroke-width="4" stroke-linecap="round"/>
      <ellipse cx="56"  cy="110" rx="8" ry="5" fill="#ff8888" opacity=".5"/>
      <ellipse cx="124" cy="110" rx="8" ry="5" fill="#ff8888" opacity=".5"/>
      <circle cx="54"  cy="143" r="5.5" fill="#1A7060" stroke="#0E5040" stroke-width="1.5"/>
      <circle cx="72"  cy="143" r="5.5" fill="#1A7060" stroke="#0E5040" stroke-width="1.5"/>
      <circle cx="90"  cy="143" r="5.5" fill="#1A7060" stroke="#0E5040" stroke-width="1.5"/>
      <circle cx="108" cy="143" r="5.5" fill="#1A7060" stroke="#0E5040" stroke-width="1.5"/>
      <circle cx="126" cy="143" r="5.5" fill="#1A7060" stroke="#0E5040" stroke-width="1.5"/>
      <circle cx="54"  cy="160" r="5.5" fill="#1A7060" stroke="#0E5040" stroke-width="1.5"/>
      <circle cx="72"  cy="160" r="5.5" fill="#1A7060" stroke="#0E5040" stroke-width="1.5"/>
      <circle cx="90"  cy="160" r="5.5" fill="#1A7060" stroke="#0E5040" stroke-width="1.5"/>
      <circle cx="108" cy="160" r="5.5" fill="#1A7060" stroke="#0E5040" stroke-width="1.5"/>
      <circle cx="126" cy="160" r="5.5" fill="#F5C842" stroke="#C89010" stroke-width="1.5"/>
      <!-- Braço polegar para cima -->
      <path d="M26 100 Q-10 90 -14 70" fill="none" stroke="#F5C842" stroke-width="20" stroke-linecap="round"/>
      <path d="M-14 70 Q-14 50 -4 44"  fill="none" stroke="#F5C842" stroke-width="14" stroke-linecap="round"/>
      <ellipse cx="-2" cy="42" rx="12" ry="8" fill="#F5C842" stroke="#C89010" stroke-width="2" transform="rotate(-20 -2 42)"/>
      <path d="M-14 68 Q-28 65 -30 55" fill="none" stroke="#F5C842" stroke-width="10" stroke-linecap="round"/>
      <path d="M-14 76 Q-30 78 -32 70" fill="none" stroke="#F5C842" stroke-width="10" stroke-linecap="round"/>
      <path d="M-14 84 Q-28 90 -28 82" fill="none" stroke="#F5C842" stroke-width="10" stroke-linecap="round"/>
      <!-- Braço direito -->
      <path d="M154 108 Q168 118 168 138" fill="none" stroke="#F5C842" stroke-width="20" stroke-linecap="round"/>
      <!-- Pernas -->
      <rect x="50" y="178" width="30" height="48" rx="15" fill="#1A9080" stroke="#0E6050" stroke-width="3"/>
      <rect x="100" y="178" width="30" height="48" rx="15" fill="#1A9080" stroke="#0E6050" stroke-width="3"/>
      <ellipse cx="65"  cy="226" rx="20" ry="10" fill="#F5C842" stroke="#C89010" stroke-width="3"/>
      <ellipse cx="115" cy="226" rx="20" ry="10" fill="#F5C842" stroke="#C89010" stroke-width="3"/>
    </svg>`,

  /* ── Dedo apontando para cima ── */
  dedo_cima: `
    <svg viewBox="0 0 180 240" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="90" cy="232" rx="55" ry="8" fill="rgba(0,0,0,.25)"/>
      <rect x="26" y="34" width="128" height="148" rx="22" fill="#F5C842" stroke="#C89010" stroke-width="4.5"/>
      <rect x="36" y="44" width="108" height="128" rx="18" fill="#2ABFA0" stroke="#1A9080" stroke-width="3"/>
      <rect x="44" y="52" width="92" height="74"  rx="12" fill="#1A8870" stroke="#0E6050" stroke-width="2"/>
      <circle cx="72"  cy="80" r="18" fill="white" opacity=".9"/>
      <circle cx="72"  cy="80" r="11" fill="#4bcfee" opacity=".8"/>
      <circle cx="72"  cy="80" r="6"  fill="#111"/>
      <circle cx="68"  cy="76" r="2.5" fill="white"/>
      <circle cx="72"  cy="80" r="18" fill="none" stroke="#222" stroke-width="4"/>
      <circle cx="108" cy="80" r="18" fill="white" opacity=".9"/>
      <circle cx="108" cy="80" r="11" fill="#4bcfee" opacity=".8"/>
      <circle cx="108" cy="80" r="6"  fill="#111"/>
      <circle cx="104" cy="76" r="2.5" fill="white"/>
      <circle cx="108" cy="80" r="18" fill="none" stroke="#222" stroke-width="4"/>
      <path d="M86 80 Q90 80 94 80" fill="none" stroke="#222" stroke-width="4" stroke-linecap="round"/>
      <path d="M64 108 Q90 126 116 108" fill="none" stroke="#222" stroke-width="4" stroke-linecap="round"/>
      <ellipse cx="56"  cy="110" rx="8" ry="5" fill="#ff8888" opacity=".5"/>
      <ellipse cx="124" cy="110" rx="8" ry="5" fill="#ff8888" opacity=".5"/>
      <circle cx="54"  cy="143" r="5.5" fill="#1A7060" stroke="#0E5040" stroke-width="1.5"/>
      <circle cx="72"  cy="143" r="5.5" fill="#1A7060" stroke="#0E5040" stroke-width="1.5"/>
      <circle cx="90"  cy="143" r="5.5" fill="#1A7060" stroke="#0E5040" stroke-width="1.5"/>
      <circle cx="108" cy="143" r="5.5" fill="#1A7060" stroke="#0E5040" stroke-width="1.5"/>
      <circle cx="126" cy="143" r="5.5" fill="#1A7060" stroke="#0E5040" stroke-width="1.5"/>
      <circle cx="54"  cy="160" r="5.5" fill="#1A7060" stroke="#0E5040" stroke-width="1.5"/>
      <circle cx="72"  cy="160" r="5.5" fill="#1A7060" stroke="#0E5040" stroke-width="1.5"/>
      <circle cx="90"  cy="160" r="5.5" fill="#1A7060" stroke="#0E5040" stroke-width="1.5"/>
      <circle cx="108" cy="160" r="5.5" fill="#1A7060" stroke="#0E5040" stroke-width="1.5"/>
      <circle cx="126" cy="160" r="5.5" fill="#F5C842" stroke="#C89010" stroke-width="1.5"/>
      <!-- Braço dedo apontando para cima -->
      <path d="M26 95 Q-5 80 -8 55" fill="none" stroke="#F5C842" stroke-width="20" stroke-linecap="round"/>
      <circle cx="-8" cy="52" r="14"  fill="#F5C842" stroke="#C89010" stroke-width="2.5"/>
      <path d="M-8 38 Q-8 24 -8 16"   fill="none" stroke="#F5C842" stroke-width="10" stroke-linecap="round"/>
      <circle cx="-8" cy="14" r="7"   fill="#F5C842" stroke="#C89010" stroke-width="2"/>
      <path d="M2 52 Q12 50 14 44"    fill="none" stroke="#F5C842" stroke-width="9" stroke-linecap="round"/>
      <path d="M2 60 Q14 62 16 56"    fill="none" stroke="#F5C842" stroke-width="9" stroke-linecap="round"/>
      <path d="M2 68 Q12 72 12 66"    fill="none" stroke="#F5C842" stroke-width="9" stroke-linecap="round"/>
      <!-- Braço direito -->
      <path d="M154 108 Q168 118 168 138" fill="none" stroke="#F5C842" stroke-width="20" stroke-linecap="round"/>
      <!-- Pernas -->
      <rect x="50"  y="178" width="30" height="48" rx="15" fill="#1A9080" stroke="#0E6050" stroke-width="3"/>
      <rect x="100" y="178" width="30" height="48" rx="15" fill="#1A9080" stroke="#0E6050" stroke-width="3"/>
      <ellipse cx="65"  cy="226" rx="20" ry="10" fill="#F5C842" stroke="#C89010" stroke-width="3"/>
      <ellipse cx="115" cy="226" rx="20" ry="10" fill="#F5C842" stroke="#C89010" stroke-width="3"/>
    </svg>`,

  /* ── Mão aberta (acenando / explicando) ── */
  mao_aberta: `
    <svg viewBox="0 0 180 240" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="90" cy="232" rx="55" ry="8" fill="rgba(0,0,0,.25)"/>
      <rect x="26" y="34" width="128" height="148" rx="22" fill="#F5C842" stroke="#C89010" stroke-width="4.5"/>
      <rect x="36" y="44" width="108" height="128" rx="18" fill="#2ABFA0" stroke="#1A9080" stroke-width="3"/>
      <rect x="44" y="52" width="92" height="74"  rx="12" fill="#1A8870" stroke="#0E6050" stroke-width="2"/>
      <circle cx="72"  cy="80" r="18" fill="white" opacity=".9"/>
      <circle cx="72"  cy="80" r="11" fill="#4bcfee" opacity=".8"/>
      <circle cx="72"  cy="80" r="6"  fill="#111"/>
      <circle cx="68"  cy="76" r="2.5" fill="white"/>
      <circle cx="72"  cy="80" r="18" fill="none" stroke="#222" stroke-width="4"/>
      <circle cx="108" cy="80" r="18" fill="white" opacity=".9"/>
      <circle cx="108" cy="80" r="11" fill="#4bcfee" opacity=".8"/>
      <circle cx="108" cy="80" r="6"  fill="#111"/>
      <circle cx="104" cy="76" r="2.5" fill="white"/>
      <circle cx="108" cy="80" r="18" fill="none" stroke="#222" stroke-width="4"/>
      <path d="M86 80 Q90 80 94 80"    fill="none" stroke="#222" stroke-width="4" stroke-linecap="round"/>
      <path d="M64 108 Q90 128 116 108" fill="none" stroke="#222" stroke-width="4" stroke-linecap="round"/>
      <ellipse cx="56"  cy="110" rx="8" ry="5" fill="#ff8888" opacity=".5"/>
      <ellipse cx="124" cy="110" rx="8" ry="5" fill="#ff8888" opacity=".5"/>
      <circle cx="54"  cy="143" r="5.5" fill="#1A7060" stroke="#0E5040" stroke-width="1.5"/>
      <circle cx="72"  cy="143" r="5.5" fill="#1A7060" stroke="#0E5040" stroke-width="1.5"/>
      <circle cx="90"  cy="143" r="5.5" fill="#1A7060" stroke="#0E5040" stroke-width="1.5"/>
      <circle cx="108" cy="143" r="5.5" fill="#1A7060" stroke="#0E5040" stroke-width="1.5"/>
      <circle cx="126" cy="143" r="5.5" fill="#1A7060" stroke="#0E5040" stroke-width="1.5"/>
      <circle cx="54"  cy="160" r="5.5" fill="#1A7060" stroke="#0E5040" stroke-width="1.5"/>
      <circle cx="72"  cy="160" r="5.5" fill="#1A7060" stroke="#0E5040" stroke-width="1.5"/>
      <circle cx="90"  cy="160" r="5.5" fill="#1A7060" stroke="#0E5040" stroke-width="1.5"/>
      <circle cx="108" cy="160" r="5.5" fill="#1A7060" stroke="#0E5040" stroke-width="1.5"/>
      <circle cx="126" cy="160" r="5.5" fill="#F5C842" stroke="#C89010" stroke-width="1.5"/>
      <!-- Braço mão aberta (4 dedos) -->
      <path d="M26 95 Q-8 75 -14 52" fill="none" stroke="#F5C842" stroke-width="20" stroke-linecap="round"/>
      <circle cx="-14" cy="50" r="16" fill="#F5C842" stroke="#C89010" stroke-width="2.5"/>
      <path d="M-6 36 Q-2 24 -2 18"    fill="none" stroke="#F5C842" stroke-width="9" stroke-linecap="round"/>
      <path d="M-18 34 Q-16 22 -14 16" fill="none" stroke="#F5C842" stroke-width="9" stroke-linecap="round"/>
      <path d="M-28 40 Q-28 28 -26 22" fill="none" stroke="#F5C842" stroke-width="9" stroke-linecap="round"/>
      <path d="M4 44 Q10 34 10 28"     fill="none" stroke="#F5C842" stroke-width="9" stroke-linecap="round"/>
      <!-- Braço direito -->
      <path d="M154 108 Q168 118 168 138" fill="none" stroke="#F5C842" stroke-width="20" stroke-linecap="round"/>
      <!-- Pernas -->
      <rect x="50"  y="178" width="30" height="48" rx="15" fill="#1A9080" stroke="#0E6050" stroke-width="3"/>
      <rect x="100" y="178" width="30" height="48" rx="15" fill="#1A9080" stroke="#0E6050" stroke-width="3"/>
      <ellipse cx="65"  cy="226" rx="20" ry="10" fill="#F5C842" stroke="#C89010" stroke-width="3"/>
      <ellipse cx="115" cy="226" rx="20" ry="10" fill="#F5C842" stroke="#C89010" stroke-width="3"/>
    </svg>`,
};

/* ─── Injeta os SVGs nas divs corretas ──────── */
function injetarMascotes() {
  // Mapa: seletor CSS → chave do SVG
  const mapa = [
    { sel: '#mascot-menu',              svg: 'acenando'   },
    { sel: '#tela-intro1 .mascot',      svg: 'polegar'    },
    { sel: '.mascot-dedo-cima',         svg: 'dedo_cima'  },
    { sel: '.mascot-mao-aberta',        svg: 'mao_aberta' },
    { sel: '#tela-escolha-ramo .mascot',svg: 'polegar'    },
    { sel: '#tela-nome-empresa .mascot',svg: 'polegar'    },
    { sel: '#tela-perfeito .mascot',    svg: 'polegar'    },
    { sel: '#tela-capital-social .mascot', svg: 'polegar' },
    { sel: '#tela-explicacao-capital .mascot', svg: 'polegar' },
  ];

  mapa.forEach(({ sel, svg }) => {
    const el = document.querySelector(sel);
    if (el && MASCOT_SVGS[svg]) {
      el.innerHTML = MASCOT_SVGS[svg];
    }
  });
}

// Roda assim que o DOM estiver pronto
document.addEventListener('DOMContentLoaded', injetarMascotes);
