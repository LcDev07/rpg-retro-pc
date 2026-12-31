/* ==========================================================================
   RPG OS 98 — Painel do Mestre (mestre.html)
   Recebe eventos ao vivo dos jogadores via PeerJS (WebRTC P2P) e
   BroadcastChannel (mesmo navegador).
   ========================================================================== */

(function () {
  'use strict';

  const CHANNEL_NAME = 'rpg-retro-pc-telemetry-v1';
  const PEER_PREFIX = 'rpg-retro-pc-gm-';

  let peer = null;
  let bc = null;
  let roomCode = '';
  let selectedPlayerId = null; // null = todos
  let excelEditCount = 0;

  const connections = new Map(); // playerId -> DataConnection
  const players = new Map();     // playerId -> state
  const events = [];             // array of event objects (newest first)

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function sanitizeRoom(raw) {
    return String(raw || '').toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 20);
  }

  function randomRoomCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let out = 'RPG';
    for (let i = 0; i < 4; i++) {
      out += chars[Math.floor(Math.random() * chars.length)];
    }
    return out;
  }

  function formatTime(ts) {
    const d = new Date(ts || Date.now());
    return [
      String(d.getHours()).padStart(2, '0'),
      String(d.getMinutes()).padStart(2, '0'),
      String(d.getSeconds()).padStart(2, '0')
    ].join(':');
  }

  function relativeTime(ts) {
    const diff = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (diff < 5) return 'agora';
    if (diff < 60) return `há ${diff}s`;
    const mins = Math.floor(diff / 60);
    return `há ${mins} min`;
  }

  function getBasePlayerUrl() {
    const loc = window.location;
    const base = loc.href.split('?')[0].replace(/mestre\.html$/i, 'index.html');
    return base.endsWith('/') ? base + 'index.html' : base;
  }

  function buildShareUrl(code) {
    return `${getBasePlayerUrl()}?sala=${encodeURIComponent(code)}`;
  }

  function init() {
    const brandIcon = document.getElementById('gm-brand-icon');
    const connBadge = document.getElementById('gm-conn-badge');
    const roomInput = document.getElementById('gm-room-input');
    const startBtn = document.getElementById('gm-start-btn');
    const newCodeBtn = document.getElementById('gm-newcode-btn');
    const shareInput = document.getElementById('gm-share-url');
    const copyBtn = document.getElementById('gm-copy-btn');
    const testBtn = document.getElementById('gm-open-pc-btn');
    const showAllBtn = document.getElementById('gm-show-all-btn');
    const playersList = document.getElementById('gm-players-list');
    const eventsList = document.getElementById('gm-events-list');
    const feedTitle = document.getElementById('gm-feed-title');
    const catFilter = document.getElementById('gm-category-filter');
    const searchInput = document.getElementById('gm-search-input');
    const exportBtn = document.getElementById('gm-export-btn');
    const clearBtn = document.getElementById('gm-clear-btn');
    const statOnline = document.getElementById('gm-stat-online');
    const statTotalPlayers = document.getElementById('gm-stat-total-players');
    const statEvents = document.getElementById('gm-stat-events');
    const statExcel = document.getElementById('gm-stat-excel');
    const statusText = document.getElementById('gm-status-text');
    const p2pStatus = document.getElementById('gm-p2p-status');

    if (window.RetroOS && window.RetroOS.Icons) {
      brandIcon.innerHTML = window.RetroOS.Icons.computer;
    }

    function setBadge(mode, text) {
      connBadge.className = 'gm-conn-badge gm-badge-' + mode;
      connBadge.textContent = text;
    }

    function updateShareLink() {
      shareInput.value = roomCode ? buildShareUrl(roomCode) : '';
    }

    function sendCommand(targetPlayerId, cmd, payload) {
      const msg = Object.assign({
        kind: 'gm_command',
        targetPlayerId: targetPlayerId,
        cmd: cmd
      }, payload || {});

      if (bc) {
        try { bc.postMessage(msg); } catch (_) {}
      }
      const conn = connections.get(targetPlayerId);
      if (conn && conn.open) {
        try { conn.send(msg); } catch (_) {}
      }
    }

    function openSendAlertModal(player) {
      const layer = document.getElementById('modal-layer');
      layer.innerHTML = `
        <div class="modal-box win-raised">
          <div class="lock-titlebar">
            <span class="lock-titlebar-left">Enviar Aviso para ${esc(player.playerName)}</span>
            <button type="button" class="win-btn win-ctrl-btn" data-close>✕</button>
          </div>
          <div class="modal-content">
            <p class="modal-message">A mensagem aparecerá como um popup clássico do Windows na tela do jogador.</p>
            <input type="text" class="win-input" data-msg-title style="width:100%;margin-bottom:8px;" value="Aviso do Sistema" placeholder="Título do aviso" />
            <textarea class="win-input" data-msg-text style="width:100%;height:78px;resize:vertical;" placeholder="Ex: Você ouviu passos se aproximando do corredor..."></textarea>
            <div class="modal-actions">
              <button type="button" class="win-btn win-btn-primary" data-send>Enviar</button>
              <button type="button" class="win-btn" data-close>Cancelar</button>
            </div>
          </div>
        </div>
      `;
      layer.classList.remove('hidden');

      function close() {
        layer.classList.add('hidden');
        layer.innerHTML = '';
      }

      layer.querySelectorAll('[data-close]').forEach(function (btn) {
        btn.addEventListener('click', close);
      });
      layer.querySelector('[data-send]').addEventListener('click', function () {
        const title = layer.querySelector('[data-msg-title]').value.trim() || 'Aviso do Sistema';
        const text = layer.querySelector('[data-msg-text]').value.trim();
        if (!text) return;
        sendCommand(player.playerId, 'alert', { title: title, text: text });
        statusText.textContent = `Aviso enviado para ${player.playerName}.`;
        close();
      });
      layer.querySelector('[data-msg-text]').focus();
    }

    function computeOnlineStatus(p) {
      if (p.left) return 'offline';
      const ageSec = (Date.now() - p.lastSeen) / 1000;
      if (ageSec <= 25) return 'online';
      if (ageSec <= 75) return 'idle';
      return 'offline';
    }

    function renderStats() {
      let online = 0;
      players.forEach(function (p) {
        if (computeOnlineStatus(p) === 'online') online++;
      });
      statOnline.textContent = String(online);
      statTotalPlayers.textContent = String(players.size);
      statEvents.textContent = String(events.length);
      statExcel.textContent = String(excelEditCount);

      if (peer && !peer.destroyed && peer.open) {
        if (online > 0) setBadge('online', `Online • ${online} jogador(es)`);
        else setBadge('waiting', `Sala ${roomCode} aberta`);
      } else if (online > 0) {
        setBadge('online', `Local • ${online} jogador(es)`);
      } else {
        setBadge('waiting', 'Aguardando jogadores');
      }
    }

    function renderPlayers() {
      showAllBtn.classList.toggle('active', selectedPlayerId === null);
      if (players.size === 0) {
        playersList.innerHTML = `
          <div class="gm-empty">
            Nenhum jogador conectado ainda.<br /><br />
            Copie o <strong>Link para Jogadores</strong> acima e envie para a mesa (ou clique em <strong>Testar PC</strong> para testar em outra aba).
          </div>
        `;
        return;
      }

      const sorted = Array.from(players.values()).sort(function (a, b) {
        return b.lastSeen - a.lastSeen;
      });

      playersList.innerHTML = '';
      sorted.forEach(function (p) {
        const status = computeOnlineStatus(p);
        const card = document.createElement('div');
        card.className = 'gm-player-card' + (selectedPlayerId === p.playerId ? ' selected' : '');
        card.innerHTML = `
          <div class="gm-player-top">
            <div class="gm-player-name-wrap">
              <span class="gm-dot gm-dot-${status}" title="${status}"></span>
              <span class="gm-player-name">${esc(p.playerName)}</span>
            </div>
            <div class="gm-player-badges">
              <span class="gm-tag ${p.locked ? 'gm-tag-lock' : 'gm-tag-open'}">${p.locked ? 'BLOQUEADO' : 'ATIVO'}</span>
              <span class="gm-tag">${p.transport === 'p2p' ? 'P2P' : 'LOCAL'}</span>
            </div>
          </div>
          <div class="gm-player-detail">
            <div><strong>Janela:</strong> ${esc(p.activeWindow || '—')}</div>
            <div><strong>Local:</strong> ${esc(p.currentLocation || '—')}</div>
            <div><strong>Ações:</strong> ${p.actionCount || 0} &nbsp;|&nbsp; <strong>Visto:</strong> ${relativeTime(p.lastSeen)}</div>
          </div>
          <div class="gm-player-actions">
            <button type="button" class="win-btn gm-mini-btn" data-act="alert">Enviar aviso</button>
            <button type="button" class="win-btn gm-mini-btn" data-act="lock">Bloquear PC</button>
          </div>
        `;

        card.addEventListener('click', function (e) {
          if (e.target.closest('button')) return;
          selectedPlayerId = p.playerId;
          renderPlayers();
          renderEvents();
        });

        card.querySelector('[data-act="alert"]').addEventListener('click', function (e) {
          e.stopPropagation();
          openSendAlertModal(p);
        });

        card.querySelector('[data-act="lock"]').addEventListener('click', function (e) {
          e.stopPropagation();
          sendCommand(p.playerId, 'lock');
          statusText.textContent = `Comando de bloqueio enviado para ${p.playerName}.`;
        });

        playersList.appendChild(card);
      });
    }

    function renderEvents() {
      const cat = catFilter.value;
      const q = searchInput.value.trim().toLowerCase();

      if (selectedPlayerId && players.has(selectedPlayerId)) {
        feedTitle.textContent = `Feed de Atividades — ${players.get(selectedPlayerId).playerName}`;
      } else {
        feedTitle.textContent = 'Feed de Atividades — Todos';
      }

      const filtered = events.filter(function (ev) {
        if (selectedPlayerId && ev.playerId !== selectedPlayerId) return false;
        if (cat !== 'all' && ev.category !== cat) return false;
        if (q) {
          const hay = `${ev.playerName} ${ev.detail} ${ev.currentLocation} ${ev.activeWindow}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      if (filtered.length === 0) {
        eventsList.innerHTML = `<div class="gm-empty">Nenhuma atividade encontrada para o filtro atual.</div>`;
        return;
      }

      const html = filtered.slice(0, 300).map(function (ev) {
        return `
          <div class="gm-event-row gm-cat-${esc(ev.category || 'system')}">
            <span class="gm-event-time">${formatTime(ev.timestamp)}</span>
            <span class="gm-event-player" title="${esc(ev.playerName)}">${esc(ev.playerName)}</span>
            <span class="gm-event-msg">${esc(ev.detail)}</span>
          </div>
        `;
      }).join('');
      eventsList.innerHTML = html;
    }

    function handlePlayerPayload(data, conn) {
      if (!data || data.kind !== 'player_event') return;

      const pid = data.playerId || 'anon';
      if (conn) {
        connections.set(pid, conn);
      }

      const prev = players.get(pid) || {};
      players.set(pid, {
        playerId: pid,
        playerName: data.playerName || prev.playerName || 'Jogador',
        locked: typeof data.locked === 'boolean' ? data.locked : Boolean(prev.locked),
        activeWindow: data.activeWindow || prev.activeWindow || '—',
        currentLocation: data.currentLocation || prev.currentLocation || '—',
        actionCount: Math.max(data.actionCount || 0, prev.actionCount || 0),
        transport: data.transport || (conn ? 'p2p' : 'local'),
        lastSeen: Date.now(),
        left: data.type === 'leave'
      });

      if (data.type !== 'heartbeat' && data.detail) {
        events.unshift({
          id: data.id || String(Date.now() + Math.random()),
          playerId: pid,
          playerName: data.playerName || 'Jogador',
          timestamp: data.timestamp || Date.now(),
          type: data.type,
          category: data.category || 'system',
          detail: data.detail,
          activeWindow: data.activeWindow || '',
          currentLocation: data.currentLocation || ''
        });
        if (events.length > 1000) events.length = 1000;
        if (data.type === 'excel_edit') excelEditCount++;
        renderEvents();
      }

      renderPlayers();
      renderStats();
    }

    function setupBroadcastChannel() {
      if (typeof BroadcastChannel === 'undefined') return;
      try {
        bc = new BroadcastChannel(CHANNEL_NAME);
        bc.onmessage = function (ev) {
          handlePlayerPayload(ev.data, null);
        };
      } catch (_) {}
    }

    function startPeerRoom(code) {
      const clean = sanitizeRoom(code) || randomRoomCode();
      roomCode = clean;
      roomInput.value = clean;
      try { localStorage.setItem('rpg_gm_room_code', clean); } catch (_) {}
      updateShareLink();

      if (peer) {
        try { peer.destroy(); } catch (_) {}
        peer = null;
      }
      connections.clear();

      if (typeof window.Peer === 'undefined') {
        p2pStatus.textContent = 'P2P: Sem conexão PeerJS (modo local ativo)';
        statusText.textContent = `Sala ${clean} pronta em modo local. Recarregue com internet para habilitar P2P remoto.`;
        renderStats();
        return;
      }

      p2pStatus.textContent = 'P2P: Conectando...';
      statusText.textContent = `Abrindo sala P2P "${clean}"...`;

      try {
        peer = new window.Peer(PEER_PREFIX + clean);
      } catch (err) {
        p2pStatus.textContent = 'P2P: Erro';
        statusText.textContent = 'Não foi possível inicializar o PeerJS.';
        return;
      }

      peer.on('open', function () {
        p2pStatus.textContent = `P2P: Sala ${clean} ativa`;
        statusText.textContent = `Sala "${clean}" aberta! Envie o link aos jogadores para monitorar ao vivo.`;
        renderStats();
      });

      peer.on('connection', function (conn) {
        conn.on('data', function (data) {
          handlePlayerPayload(data, conn);
        });
        conn.on('close', function () {
          connections.forEach(function (c, pid) {
            if (c === conn) {
              connections.delete(pid);
              const p = players.get(pid);
              if (p) p.left = true;
            }
          });
          renderPlayers();
          renderStats();
        });
      });

      peer.on('error', function (err) {
        if (err && err.type === 'unavailable-id') {
          p2pStatus.textContent = 'P2P: Código em uso';
          statusText.textContent = `O código "${clean}" já está aberto em outra aba. Clique em "Gerar" para outro código.`;
          setBadge('offline', 'Código em uso');
        } else {
          p2pStatus.textContent = 'P2P: Indisponível';
          statusText.textContent = 'Aviso: conexão P2P oscilou. Canal local continua ativo.';
        }
      });
    }

    // Eventos UI
    startBtn.addEventListener('click', function () {
      startPeerRoom(roomInput.value);
    });

    newCodeBtn.addEventListener('click', function () {
      startPeerRoom(randomRoomCode());
    });

    roomInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') startPeerRoom(roomInput.value);
    });

    copyBtn.addEventListener('click', async function () {
      const url = shareInput.value;
      if (!url) return;
      try {
        await navigator.clipboard.writeText(url);
        const orig = copyBtn.textContent;
        copyBtn.textContent = 'Copiado!';
        statusText.textContent = 'Link dos jogadores copiado para a área de transferência.';
        setTimeout(function () { copyBtn.textContent = orig; }, 1800);
      } catch (_) {
        shareInput.select();
        document.execCommand('copy');
        statusText.textContent = 'Link selecionado e copiado.';
      }
    });

    testBtn.addEventListener('click', function () {
      if (shareInput.value) window.open(shareInput.value, '_blank');
    });

    showAllBtn.addEventListener('click', function () {
      selectedPlayerId = null;
      renderPlayers();
      renderEvents();
    });

    catFilter.addEventListener('change', renderEvents);
    searchInput.addEventListener('input', renderEvents);

    clearBtn.addEventListener('click', function () {
      events.length = 0;
      excelEditCount = 0;
      renderEvents();
      renderStats();
      statusText.textContent = 'Feed de atividades limpo.';
    });

    exportBtn.addEventListener('click', function () {
      const lines = events.slice().reverse().map(function (ev) {
        return `[${formatTime(ev.timestamp)}] [${ev.playerName}] (${ev.category}) ${ev.detail}`;
      });
      const blob = new Blob([lines.join('\r\n')], { type: 'text/plain;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `log_rpg_${roomCode || 'sessao'}.txt`;
      a.click();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    });

    // Atualiza "visto há Xs" periodicamente
    setInterval(function () {
      renderPlayers();
      renderStats();
    }, 5000);

    // Boot
    setupBroadcastChannel();
    let savedCode = '';
    try { savedCode = localStorage.getItem('rpg_gm_room_code') || ''; } catch (_) {}
    const initialCode = sanitizeRoom(new URLSearchParams(window.location.search).get('sala')) || savedCode || randomRoomCode();
    startPeerRoom(initialCode);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
