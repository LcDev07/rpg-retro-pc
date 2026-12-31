/* ==========================================================================
   RPG OS 98 — Inicialização Principal (Área de Trabalho, Menu Iniciar, Tray)
   ========================================================================== */

(function (global) {
  'use strict';

  global.RetroOS = global.RetroOS || {};

  function openFile(filePath) {
    const VFS = global.RetroOS.VFS;
    const node = VFS.getNode(filePath);
    if (!node) {
      global.RetroOS.WM.alert('Erro', `Arquivo não encontrado:\n${filePath}`);
      return;
    }
    if (node.type === 'folder') {
      global.RetroOS.ExplorerApp.open(filePath);
      return;
    }
    const ext = (node.ext || '').toLowerCase();
    if (ext === 'xls' || ext === 'xlsx') {
      global.RetroOS.ExcelApp.open(filePath);
    } else if (ext === 'bmp' || ext === 'png' || ext === 'jpg') {
      global.RetroOS.ImageViewerApp.open(filePath);
    } else {
      global.RetroOS.NotepadApp.open(filePath);
    }
  }

  global.RetroOS.openFile = openFile;

  function init() {
    const VFS = global.RetroOS.VFS;
    const WM = global.RetroOS.WM;
    const Icons = global.RetroOS.Icons;
    const Sound = global.RetroOS.Sound;
    const esc = global.RetroOS.Utils.escapeHtml;
    const cfg = global.RetroOS.OS_CONFIG;

    VFS.init();
    if (global.RetroOS.Telemetry) global.RetroOS.Telemetry.init();
    global.RetroOS.LockScreen.init();

    const desktopEl = document.getElementById('desktop');
    const desktopIconsEl = document.getElementById('desktop-icons');
    const startBtn = document.getElementById('start-btn');
    const startBtnIcon = document.getElementById('start-btn-icon');
    const startMenu = document.getElementById('start-menu');
    const quickLaunchEl = document.getElementById('quick-launch');
    const soundBtn = document.getElementById('tray-sound-btn');
    const crtBtn = document.getElementById('tray-crt-btn');
    const resetBtn = document.getElementById('tray-reset-btn');
    const gmBtn = document.getElementById('tray-gm-btn');
    const gmDot = document.getElementById('tray-gm-dot');
    const clockEl = document.getElementById('tray-clock');

    function updateGmTray() {
      if (!global.RetroOS.Telemetry || !gmBtn || !gmDot) return;
      const st = global.RetroOS.Telemetry.getStatus();
      gmDot.className = 'tray-gm-dot ' + (st.p2pStatus || 'idle');
      if (st.roomCode) {
        const label = st.p2pStatus === 'connected' ? 'Conectado ao Mestre' : (st.p2pStatus === 'connecting' ? 'Conectando ao Mestre...' : 'Aguardando Mestre');
        gmBtn.title = `${label} | Sala: ${st.roomCode} | Jogador: ${st.playerName} (clique para alterar)`;
      } else {
        gmBtn.title = `Modo local | Jogador: ${st.playerName} (clique para entrar em uma sala do Mestre)`;
      }
    }
    if (gmBtn && global.RetroOS.Telemetry) {
      gmBtn.addEventListener('click', async function () {
        const st = global.RetroOS.Telemetry.getStatus();
        const name = await WM.prompt('Identificação', 'Seu nome (visível no Painel do Mestre):', st.playerName || 'Jogador');
        if (name !== null) global.RetroOS.Telemetry.setPlayerName(name);
        const room = await WM.prompt('Sala do Mestre', 'Código da sala (deixe em branco para modo local):', st.roomCode || '');
        if (room !== null) global.RetroOS.Telemetry.setRoomCode(room);
        updateGmTray();
      });
      global.RetroOS.Telemetry.onStatus(updateGmTray);
      updateGmTray();
    }

    startBtnIcon.innerHTML = Icons.winFlag;

    // Quick Launch na barra de tarefas
    const quickApps = [
      { title: 'Explorador de Arquivos', icon: Icons.explorer, action: function () { global.RetroOS.ExplorerApp.open('C:\\Documentos'); } },
      { title: 'Microsoft Excel 98', icon: Icons.excel, action: function () { global.RetroOS.ExcelApp.open(null); } },
      { title: 'SIVORC — Registro Civil & IML', icon: Icons.registry, action: function () { global.RetroOS.RegistryApp.open(); } },
      { title: 'Bloco de Notas', icon: Icons.txt, action: function () { global.RetroOS.NotepadApp.open(null); } }
    ];
    quickApps.forEach(function (app) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quick-launch-btn';
      btn.title = app.title;
      btn.innerHTML = app.icon;
      btn.addEventListener('click', app.action);
      quickLaunchEl.appendChild(btn);
    });

    // Ícones da Área de Trabalho
    let selectedDesktopId = null;

    function renderDesktopIcons() {
      desktopIconsEl.innerHTML = '';

      const trashItems = VFS.listDir('C:\\Lixeira');
      const systemShortcuts = [
        {
          id: 'sys-mypc',
          label: 'Meu Computador',
          icon: Icons.computer,
          onOpen: function () { global.RetroOS.ExplorerApp.open('C:'); }
        },
        {
          id: 'sys-explorer',
          label: 'Explorador de Arquivos',
          icon: Icons.explorer,
          onOpen: function () { global.RetroOS.ExplorerApp.open('C:\\Documentos'); }
        },
        {
          id: 'sys-excel',
          label: 'Microsoft Excel 98',
          icon: Icons.excel,
          onOpen: function () { global.RetroOS.ExcelApp.open(null); }
        },
        {
          id: 'sys-registry',
          label: 'SIVORC (IML / Registro)',
          icon: Icons.registry,
          onOpen: function () { global.RetroOS.RegistryApp.open(); }
        },
        {
          id: 'sys-trash',
          label: trashItems.length > 0 ? `Lixeira (${trashItems.length})` : 'Lixeira',
          icon: trashItems.length > 0 ? Icons.trashFull : Icons.trash,
          onOpen: function () { global.RetroOS.ExplorerApp.open('C:\\Lixeira'); }
        }
      ];

      // Arquivos reais em C:\Area_de_Trabalho
      const desktopFiles = VFS.listDir('C:\\Area_de_Trabalho')
        .sort(function (a, b) {
          if (a.node.type !== b.node.type) return a.node.type === 'folder' ? -1 : 1;
          return a.name.localeCompare(b.name, 'pt-BR');
        })
        .map(function (entry) {
          return {
            id: 'vfs-' + entry.path,
            label: entry.name,
            icon: global.RetroOS.getIconForNode(entry.node),
            vfsPath: entry.path,
            onOpen: function () { openFile(entry.path); }
          };
        });

      const allIcons = systemShortcuts.concat(desktopFiles);
      allIcons.forEach(function (item) {
        const el = document.createElement('div');
        el.className = 'desktop-icon' + (selectedDesktopId === item.id ? ' selected' : '');
        el.innerHTML = `
          <div class="desktop-icon-img">${item.icon}</div>
          <div class="desktop-icon-label">${esc(item.label)}</div>
        `;
        el.addEventListener('click', function (e) {
          e.stopPropagation();
          selectedDesktopId = item.id;
          renderDesktopIcons();
        });
        el.addEventListener('dblclick', function (e) {
          e.stopPropagation();
          item.onOpen();
        });
        if (item.vfsPath) {
          el.addEventListener('contextmenu', function (e) {
            e.preventDefault();
            e.stopPropagation();
            selectedDesktopId = item.id;
            renderDesktopIcons();
            WM.showContextMenu(e.clientX, e.clientY, [
              { label: 'Abrir', onClick: item.onOpen },
              {
                label: 'Renomear',
                onClick: async function () {
                  const oldName = VFS.getBaseName(item.vfsPath);
                  const next = await WM.prompt('Renomear', `Novo nome para "${oldName}":`, oldName);
                  if (next) {
                    const res = VFS.renameNode(item.vfsPath, next);
                    if (!res.ok) WM.alert('Erro', res.error);
                  }
                }
              },
              {
                label: 'Enviar para Lixeira',
                onClick: async function () {
                  const ok = await WM.confirm('Excluir', `Mover "${VFS.getBaseName(item.vfsPath)}" para a Lixeira?`);
                  if (ok) VFS.deleteNode(item.vfsPath);
                }
              }
            ]);
          });
        }
        desktopIconsEl.appendChild(el);
      });
    }

    desktopEl.addEventListener('click', function () {
      selectedDesktopId = null;
      renderDesktopIcons();
      closeStartMenu();
    });

    desktopEl.addEventListener('contextmenu', function (e) {
      if (e.target.closest('.win-window') || e.target.closest('.desktop-icon')) return;
      e.preventDefault();
      closeStartMenu();
      WM.showContextMenu(e.clientX, e.clientY, [
        { label: 'Abrir Explorador de Arquivos', onClick: function () { global.RetroOS.ExplorerApp.open('C:\\Documentos'); } },
        { label: 'Abrir Microsoft Excel 98', onClick: function () { global.RetroOS.ExcelApp.open(null); } },
        { divider: true },
        {
          label: 'Novo Documento de Texto (.txt)',
          onClick: async function () {
            const name = await WM.prompt('Novo Texto', 'Nome do arquivo na Área de Trabalho:', 'Anotacao.txt');
            if (!name) return;
            const res = VFS.createFile('C:\\Area_de_Trabalho', name, 'txt', '');
            if (res.ok) openFile(res.path);
          }
        },
        {
          label: 'Nova Planilha Excel (.xls)',
          onClick: async function () {
            const name = await WM.prompt('Nova Planilha', 'Nome da planilha na Área de Trabalho:', 'Planilha_RPG.xls');
            if (!name) return;
            const res = VFS.createFile('C:\\Area_de_Trabalho', name, 'xls', global.RetroOS.ExcelEngine.createEmptyWorkbook('Plan1'));
            if (res.ok) openFile(res.path);
          }
        },
        { divider: true },
        { label: 'Bloquear Computador', onClick: function () { global.RetroOS.LockScreen.lock(); } }
      ]);
    });

    // Menu Iniciar
    function renderStartMenu() {
      const xlsFiles = VFS.findFilesByExt('xls').slice(0, 4);
      const recentSection = xlsFiles.length > 0
        ? `<div class="menu-divider"></div>
          <div class="start-section-title">Planilhas no Computador</div>
          ${xlsFiles.map(function (f) {
            return `<button type="button" class="start-item" data-open-path="${esc(f.path)}">${Icons.excel}<span>${esc(f.name)}</span></button>`;
          }).join('')}`
        : '';

      startMenu.innerHTML = `
        <div class="start-sidebar">
          <div class="start-sidebar-text">RPG OS <span>98</span></div>
        </div>
        <div class="start-items">
          <button type="button" class="start-item" data-start-act="explorer">${Icons.explorer}<span>Explorador de Arquivos</span></button>
          <button type="button" class="start-item" data-start-act="excel">${Icons.excel}<span>Microsoft Excel 98</span></button>
          <button type="button" class="start-item" data-start-act="registry">${Icons.registry}<span>SIVORC (IML / Registro)</span></button>
          <button type="button" class="start-item" data-start-act="notepad">${Icons.txt}<span>Bloco de Notas</span></button>
          ${recentSection}
          <div class="menu-divider"></div>
          <button type="button" class="start-item" data-start-act="reset">${Icons.reset}<span>Restaurar Arquivos RPG</span></button>
          <button type="button" class="start-item" data-start-act="lock">${Icons.lock}<span>Bloquear Computador...</span></button>
        </div>
      `;
    }

    function openStartMenu() {
      renderStartMenu();
      startMenu.classList.remove('hidden');
      startBtn.classList.add('active');
      startBtn.setAttribute('aria-expanded', 'true');
    }

    function closeStartMenu() {
      startMenu.classList.add('hidden');
      startBtn.classList.remove('active');
      startBtn.setAttribute('aria-expanded', 'false');
    }

    startBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      if (startMenu.classList.contains('hidden')) openStartMenu();
      else closeStartMenu();
    });

    startMenu.addEventListener('click', async function (e) {
      const openBtn = e.target.closest('[data-open-path]');
      if (openBtn) {
        closeStartMenu();
        openFile(openBtn.dataset.openPath);
        return;
      }
      const actBtn = e.target.closest('[data-start-act]');
      if (!actBtn) return;
      const act = actBtn.dataset.startAct;
      closeStartMenu();

      if (act === 'explorer') global.RetroOS.ExplorerApp.open('C:\\Documentos');
      else if (act === 'excel') global.RetroOS.ExcelApp.open(null);
      else if (act === 'registry') global.RetroOS.RegistryApp.open();
      else if (act === 'notepad') global.RetroOS.NotepadApp.open(null);
      else if (act === 'lock') global.RetroOS.LockScreen.lock();
      else if (act === 'reset') await handleResetRPG();
    });

    document.addEventListener('mousedown', function (e) {
      if (!e.target.closest('#start-menu') && !e.target.closest('#start-btn')) {
        closeStartMenu();
      }
    });

    // System Tray: Som, CRT, Reset, Relógio
    function updateSoundIcon() {
      soundBtn.innerHTML = Sound.isMuted() ? Icons.soundOff : Icons.soundOn;
      soundBtn.title = Sound.isMuted() ? 'Som desativado (clique para ativar)' : 'Som ativado (clique para silenciar)';
    }
    soundBtn.addEventListener('click', function () {
      Sound.toggleMute();
      updateSoundIcon();
    });
    updateSoundIcon();

    crtBtn.innerHTML = Icons.crt;
    crtBtn.addEventListener('click', function () {
      const enabled = document.body.classList.toggle('crt-enabled');
      crtBtn.classList.toggle('active', enabled);
    });

    async function handleResetRPG() {
      const ok = await WM.confirm(
        'Restaurar Arquivos Padrão do RPG',
        'Deseja restaurar todas as pastas, textos e planilhas para o estado inicial da campanha?\n(Qualquer edição feita nesta sessão será desfeita.)'
      );
      if (ok) {
        VFS.reset();
        WM.alert('Sistema Restaurado', 'Todos os arquivos originais do RPG foram restaurados com sucesso.');
      }
    }

    resetBtn.innerHTML = Icons.reset;
    resetBtn.addEventListener('click', handleResetRPG);

    function updateClock() {
      const d = new Date();
      const hh = String(d.getHours()).padStart(2, '0');
      const mm = String(d.getMinutes()).padStart(2, '0');
      clockEl.textContent = `${hh}:${mm}`;
      clockEl.title = `${cfg.rpgDate} — ${cfg.workstation}`;
    }
    updateClock();
    setInterval(updateClock, 1000);

    // Atalho global Ctrl+Alt+L para bloquear
    document.addEventListener('keydown', function (e) {
      if (e.ctrlKey && e.altKey && e.key.toLowerCase() === 'l') {
        e.preventDefault();
        global.RetroOS.LockScreen.lock();
      }
    });

    VFS.onChange(renderDesktopIcons);
    renderDesktopIcons();
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
