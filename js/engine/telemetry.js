/* ==========================================================================
   RPG OS 98 — Telemetria do Jogador para o Painel do Mestre (mestre.html)
   Suporta:
   1) Tempo real entre PCs/celulares diferentes via PeerJS (WebRTC P2P)
   2) Tempo real entre abas do mesmo navegador via BroadcastChannel (offline)
   ========================================================================== */

(function (global) {
  'use strict';

  global.RetroOS = global.RetroOS || {};

  const CHANNEL_NAME = 'rpg-retro-pc-telemetry-v1';
  const PEER_PREFIX = 'rpg-retro-pc-gm-';

  let bc = null;
  let peer = null;
  let gmConn = null;
  let retryTimer = null;
  let heartbeatTimer = null;
  let pendingQueue = [];
  let statusListeners = new Set();

  const state = {
    playerId: '',
    playerName: '',
    roomCode: '',
    locked: true,
    activeWindow: 'Tela de Bloqueio',
    currentLocation: 'Tela de Bloqueio',
    p2pStatus: 'idle', // 'idle' | 'connecting' | 'connected' | 'error'
    actionCount: 0
  };

  function safeStorageGet(key) {
    try { return sessionStorage.getItem(key) || ''; } catch (_) { return ''; }
  }

  function safeStorageSet(key, val) {
    try { sessionStorage.setItem(key, val); } catch (_) {}
  }

  function sanitizeRoom(raw) {
    return String(raw || '').toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 20);
  }

  function genId(prefix) {
    return prefix + '-' + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
  }

  function readQueryRoom() {
    try {
      const params = new URLSearchParams(global.location.search);
      return sanitizeRoom(params.get('sala') || params.get('room') || '');
    } catch (_) {
      return '';
    }
  }

  function emitStatus() {
    statusListeners.forEach(function (cb) {
      try { cb(getStatus()); } catch (_) {}
    });
  }

  function getStatus() {
    return {
      playerId: state.playerId,
      playerName: state.playerName,
      roomCode: state.roomCode,
      p2pStatus: state.p2pStatus
    };
  }

  function onStatus(cb) {
    statusListeners.add(cb);
    return function () { statusListeners.delete(cb); };
  }

  function handleIncomingCommand(msg) {
    if (!msg || msg.kind !== 'gm_command') return;
    if (msg.targetPlayerId && msg.targetPlayerId !== state.playerId) return;

    if (msg.cmd === 'sync_citizens' && global.RetroOS.CitizensDB) {
      if ((msg.schemaVersion || 0) < 3) return;
      global.RetroOS.CitizensDB.setAllFromSync(msg.citizens || [], Boolean(msg.allowEmpty));
    } else if (msg.cmd === 'alert' && global.RetroOS.WM) {
      global.RetroOS.WM.alert(
        msg.title || 'Mensagem do Sistema',
        msg.text || ''
      );
      if (global.RetroOS.Sound) global.RetroOS.Sound.playError();
    } else if (msg.cmd === 'lock' && global.RetroOS.LockScreen) {
      global.RetroOS.LockScreen.lock();
      send('system', 'Computador bloqueado remotamente pelo Mestre.', { category: 'system' });
    }
  }

  function setupBroadcastChannel() {
    if (typeof BroadcastChannel === 'undefined') return;
    try {
      bc = new BroadcastChannel(CHANNEL_NAME);
      bc.onmessage = function (ev) {
        handleIncomingCommand(ev.data);
      };
    } catch (_) {
      bc = null;
    }
  }

  function buildPayload(type, detail, meta) {
    return {
      kind: 'player_event',
      id: genId('evt'),
      roomCode: state.roomCode || 'LOCAL',
      playerId: state.playerId,
      playerName: state.playerName || 'Jogador',
      timestamp: Date.now(),
      type: type,
      category: (meta && meta.category) || 'system',
      detail: detail || '',
      locked: state.locked,
      activeWindow: state.activeWindow,
      currentLocation: state.currentLocation,
      actionCount: state.actionCount,
      transport: gmConn && gmConn.open ? 'p2p' : 'local',
      meta: meta || {}
    };
  }

  function deliver(payload) {
    // 1. Sempre envia pelo BroadcastChannel local (mesmo navegador / abas diferentes)
    if (bc) {
      try { bc.postMessage(payload); } catch (_) {}
    }

    // 2. Se conectado via PeerJS ao Mestre remoto, envia P2P
    if (gmConn && gmConn.open) {
      try {
        gmConn.send(Object.assign({}, payload, { transport: 'p2p' }));
      } catch (_) {}
    } else if (state.roomCode) {
      pendingQueue.push(payload);
      if (pendingQueue.length > 30) pendingQueue.shift();
    }
  }

  function flushQueue() {
    if (!gmConn || !gmConn.open || pendingQueue.length === 0) return;
    const items = pendingQueue.splice(0, pendingQueue.length);
    items.forEach(function (item) {
      try {
        gmConn.send(Object.assign({}, item, { transport: 'p2p' }));
      } catch (_) {}
    });
  }

  function disconnectPeer() {
    if (retryTimer) {
      clearTimeout(retryTimer);
      retryTimer = null;
    }
    if (gmConn) {
      try { gmConn.close(); } catch (_) {}
      gmConn = null;
    }
    if (peer) {
      try { peer.destroy(); } catch (_) {}
      peer = null;
    }
    state.p2pStatus = 'idle';
    emitStatus();
  }

  function connectToRoom(code) {
    const clean = sanitizeRoom(code);
    state.roomCode = clean;
    safeStorageSet('rpg_room_code', clean);

    disconnectPeer();
    if (!clean) return;

    if (typeof global.Peer === 'undefined') {
      state.p2pStatus = 'error';
      emitStatus();
      // Tenta novamente em caso de script defer ainda carregando
      retryTimer = setTimeout(function () {
        if (state.roomCode === clean) connectToRoom(clean);
      }, 2500);
      return;
    }

    state.p2pStatus = 'connecting';
    emitStatus();

    const targetPeerId = PEER_PREFIX + clean;
    try {
      peer = new global.Peer();
    } catch (_) {
      state.p2pStatus = 'error';
      emitStatus();
      return;
    }

    peer.on('open', function () {
      if (state.roomCode !== clean || !peer) return;
      try {
        const conn = peer.connect(targetPeerId, { reliable: true });
        gmConn = conn;

        conn.on('open', function () {
          state.p2pStatus = 'connected';
          emitStatus();
          // Envia presença inicial + fila pendente
          const hello = buildPayload('presence', `Conectou-se à sala ${clean}.`, { category: 'system' });
          try { conn.send(Object.assign({}, hello, { transport: 'p2p' })); } catch (_) {}
          requestCitizensSync();
          flushQueue();
        });

        conn.on('data', function (data) {
          handleIncomingCommand(data);
        });

        conn.on('close', function () {
          if (gmConn === conn) {
            gmConn = null;
            state.p2pStatus = 'connecting';
            emitStatus();
            retryTimer = setTimeout(function () {
              if (state.roomCode === clean) connectToRoom(clean);
            }, 4000);
          }
        });

        conn.on('error', function () {
          state.p2pStatus = 'error';
          emitStatus();
        });
      } catch (_) {
        state.p2pStatus = 'error';
        emitStatus();
      }
    });

    peer.on('error', function () {
      state.p2pStatus = 'error';
      emitStatus();
      if (!retryTimer && state.roomCode === clean) {
        retryTimer = setTimeout(function () {
          retryTimer = null;
          if (state.roomCode === clean) connectToRoom(clean);
        }, 6000);
      }
    });
  }

  function startHeartbeat() {
    if (heartbeatTimer) clearInterval(heartbeatTimer);
    heartbeatTimer = setInterval(function () {
      if (!bc && !(gmConn && gmConn.open)) return;
      const ping = buildPayload('heartbeat', '', { category: 'heartbeat' });
      if (bc) {
        try { bc.postMessage(ping); } catch (_) {}
      }
      if (gmConn && gmConn.open) {
        try { gmConn.send(Object.assign({}, ping, { transport: 'p2p' })); } catch (_) {}
      }
    }, 8000);
  }

  function init() {
    state.playerId = safeStorageGet('rpg_player_id');
    if (!state.playerId) {
      state.playerId = genId('jog');
      safeStorageSet('rpg_player_id', state.playerId);
    }

    state.playerName = safeStorageGet('rpg_player_name') || 'Jogador';

    const queryRoom = readQueryRoom();
    const storedRoom = sanitizeRoom(safeStorageGet('rpg_room_code'));
    state.roomCode = queryRoom || storedRoom || '';

    setupBroadcastChannel();
    startHeartbeat();

    if (state.roomCode) {
      connectToRoom(state.roomCode);
    }

    deliver(buildPayload('presence', 'Abriu o terminal do PC.', { category: 'system' }));
    requestCitizensSync();

    global.addEventListener('beforeunload', function () {
      const bye = buildPayload('leave', 'Fechou o terminal do PC.', { category: 'system' });
      if (bc) {
        try { bc.postMessage(bye); } catch (_) {}
      }
      if (gmConn && gmConn.open) {
        try { gmConn.send(Object.assign({}, bye, { transport: 'p2p' })); } catch (_) {}
      }
    });
  }

  function setPlayerName(name) {
    const clean = String(name || '').trim().slice(0, 32) || 'Jogador';
    state.playerName = clean;
    safeStorageSet('rpg_player_name', clean);
    emitStatus();
  }

  function setRoomCode(code) {
    const clean = sanitizeRoom(code);
    if (clean === state.roomCode && state.p2pStatus === 'connected') return;
    connectToRoom(clean);
  }

  function setState(patch) {
    if (!patch) return;
    if (typeof patch.locked === 'boolean') state.locked = patch.locked;
    if (patch.activeWindow !== undefined) state.activeWindow = String(patch.activeWindow);
    if (patch.currentLocation !== undefined) state.currentLocation = String(patch.currentLocation);
  }

  function requestCitizensSync() {
    deliver(buildPayload('request_citizens', '', { category: 'heartbeat' }));
  }

  function send(type, detail, meta) {
    if (type !== 'heartbeat' && type !== 'request_citizens') state.actionCount += 1;
    if (meta && typeof meta.locked === 'boolean') state.locked = meta.locked;
    if (meta && meta.activeWindow) state.activeWindow = String(meta.activeWindow);
    if (meta && meta.currentLocation) state.currentLocation = String(meta.currentLocation);
    deliver(buildPayload(type, detail, meta));
  }

  global.RetroOS.Telemetry = {
    init: init,
    send: send,
    requestCitizensSync: requestCitizensSync,
    setState: setState,
    setPlayerName: setPlayerName,
    setRoomCode: setRoomCode,
    getStatus: getStatus,
    onStatus: onStatus,
    hasUrlRoom: function () { return Boolean(readQueryRoom()); },
    sanitizeRoom: sanitizeRoom
  };
})(window);
