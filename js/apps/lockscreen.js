/* ==========================================================================
   RPG OS 98 — Tela de Bloqueio / Logon do Windows 98/2000
   ========================================================================== */

(function (global) {
  'use strict';

  global.RetroOS = global.RetroOS || {};

  let clockTimer = null;

  function formatCurrentTime() {
    const d = new Date();
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    const ss = String(d.getSeconds()).padStart(2, '0');
    return `${hh}:${mm}:${ss}`;
  }

  function render() {
    const container = document.getElementById('lock-screen');
    if (!container) return;

    const cfg = global.RetroOS.OS_CONFIG;
    const Icons = global.RetroOS.Icons;
    const esc = global.RetroOS.Utils.escapeHtml;
    const tel = global.RetroOS.Telemetry;
    const telStatus = tel ? tel.getStatus() : { playerName: '', roomCode: '' };
    const savedPlayerName = telStatus.playerName && telStatus.playerName !== 'Jogador' ? telStatus.playerName : '';
    const hasRoom = Boolean(telStatus.roomCode);
    const isNumericPattern = cfg.requirePassword && /^\d{4}-\d$/.test(String(cfg.password));

    container.innerHTML = `
      <div class="lock-dialog win-raised">
        <div class="lock-titlebar">
          <div class="lock-titlebar-left">
            <span style="display:inline-flex;width:15px;height:15px;">${Icons.lock}</span>
            <span>Logon do Windows — ${esc(cfg.workstation)}</span>
          </div>
        </div>

        <div class="lock-banner">
          <div class="lock-banner-brand">
            <div style="width:32px;height:32px;flex-shrink:0;">${Icons.winFlag}</div>
            <div>
              <div class="lock-banner-title">RPG OS 98</div>
              <div class="lock-banner-sub">${esc(cfg.systemName)}</div>
            </div>
          </div>
          <div class="lock-clock-box">
            <div class="lock-clock-time" id="lock-clock-time">${formatCurrentTime()}</div>
            <div class="lock-clock-date">${esc(cfg.rpgDate)}</div>
          </div>
        </div>

        <form class="lock-body" id="lock-form">
          <div class="lock-user-card">
            <div class="lock-avatar">${Icons.user}</div>
            <div>
              <div class="lock-user-name">${esc(cfg.userName)}</div>
              ${cfg.userRole ? `<div class="lock-user-role">${esc(cfg.userRole)}</div>` : ''}
              <div class="lock-user-station">TERMINAL: ${esc(cfg.workstation)}</div>
            </div>
          </div>

          <div class="lock-form-row">
            <label for="lock-user-input">Usuário:</label>
            <input id="lock-user-input" class="win-input" type="text" value="${esc(cfg.userName)}" readonly />
          </div>

          <div class="lock-form-row">
            <label for="lock-player-input">Seu nome:</label>
            <input
              id="lock-player-input"
              class="win-input"
              type="text"
              value="${esc(savedPlayerName)}"
              placeholder="Ex: Lucas, Ana (opcional)"
              autocomplete="off"
              maxlength="32"
            />
          </div>

          <div class="lock-form-row">
            <label for="lock-pass-input">Senha:</label>
            <input
              id="lock-pass-input"
              class="win-input"
              type="password"
              ${isNumericPattern ? 'inputmode="numeric" maxlength="6"' : ''}
              placeholder="${cfg.requirePassword ? (isNumericPattern ? 'Digite os 5 números (0000-0)...' : 'Digite a senha de acesso...') : '(Não obrigatória — clique em Entrar)'}"
              autocomplete="off"
            />
          </div>

          ${hasRoom
            ? `<div class="lock-status-note">Sala conectada: <strong>${esc(telStatus.roomCode)}</strong> — ações sincronizadas com o Mestre.</div>`
            : ''
          }

          ${cfg.requirePassword
            ? (cfg.passwordHint ? `<div class="lock-status-note">Dica: ${esc(cfg.passwordHint)}</div>` : '')
            : `<div class="lock-status-note">Sessão liberada — nenhuma senha obrigatória. Clique em <strong>Entrar</strong> ou pressione <strong>Enter</strong>.</div>`
          }

          <div id="lock-error-box" class="lock-error hidden"></div>

          <div class="lock-actions">
            <button type="submit" id="lock-enter-btn" class="win-btn win-btn-primary">Entrar</button>
          </div>
        </form>
      </div>
      <div class="lock-footer-tip">
        Dica: você pode bloquear este computador novamente a qualquer momento pelo menu Iniciar.
      </div>
    `;

    const form = container.querySelector('#lock-form');
    const playerInput = container.querySelector('#lock-player-input');
    const passInput = container.querySelector('#lock-pass-input');
    const errBox = container.querySelector('#lock-error-box');
    const enterBtn = container.querySelector('#lock-enter-btn');

    if (isNumericPattern && passInput) {
      passInput.addEventListener('input', function () {
        const digits = passInput.value.replace(/\D/g, '').slice(0, 5);
        passInput.value = digits.length > 4 ? digits.slice(0, 4) + '-' + digits.slice(4) : digits;
      });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (tel && playerInput) {
        tel.setPlayerName(playerInput.value.trim() || 'Jogador');
      }
      if (cfg.requirePassword) {
        const rawPass = passInput.value.trim();
        const expected = String(cfg.password);
        const matchesExact = rawPass === expected;
        const matchesDigits = isNumericPattern && rawPass.replace(/\D/g, '') === expected.replace(/\D/g, '');
        if (!matchesExact && !matchesDigits) {
          errBox.textContent = 'Senha incorreta. Tente novamente.';
          errBox.classList.remove('hidden');
          if (global.RetroOS.Sound) global.RetroOS.Sound.playError();
          if (tel) tel.send('auth_fail', `Tentou senha incorreta: "${rawPass.slice(0, 30)}"`, { category: 'system', locked: true });
          passInput.select();
          return;
        }
      }
      unlock();
    });

    if (cfg.requirePassword) {
      passInput.focus();
    } else {
      enterBtn.focus();
    }

    startClock();
  }

  function startClock() {
    if (clockTimer) clearInterval(clockTimer);
    clockTimer = setInterval(function () {
      const el = document.getElementById('lock-clock-time');
      if (el) el.textContent = formatCurrentTime();
    }, 1000);
  }

  function unlock() {
    const container = document.getElementById('lock-screen');
    if (container) container.classList.add('hidden');
    if (global.RetroOS.Sound) global.RetroOS.Sound.playStartup();
    if (global.RetroOS.Telemetry) {
      global.RetroOS.Telemetry.send('unlock', 'Desbloqueou o computador e entrou na Área de Trabalho.', {
        category: 'system',
        locked: false,
        activeWindow: 'Área de Trabalho',
        currentLocation: 'C:\\Area_de_Trabalho'
      });
    }
  }

  function lock() {
    const container = document.getElementById('lock-screen');
    if (!container) return;
    container.classList.remove('hidden');
    if (global.RetroOS.Telemetry) {
      global.RetroOS.Telemetry.send('lock', 'Bloqueou o computador (tela de logon).', {
        category: 'system',
        locked: true,
        activeWindow: 'Tela de Bloqueio',
        currentLocation: 'Tela de Bloqueio'
      });
    }
    render();
  }

  global.RetroOS.LockScreen = {
    init: render,
    lock: lock,
    unlock: unlock
  };
})(window);
