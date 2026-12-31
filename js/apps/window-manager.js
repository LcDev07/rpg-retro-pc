/* ==========================================================================
   RPG OS 98 — Gerenciador de Janelas, Diálogos Modais e Menu de Contexto
   ========================================================================== */

(function (global) {
  'use strict';

  global.RetroOS = global.RetroOS || {};

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  global.RetroOS.Utils = { escapeHtml: escapeHtml };

  const windows = new Map();
  let zCounter = 20;
  let winIdCounter = 1;
  let focusedId = null;
  let cascadeOffset = 0;

  function getLayer() {
    return document.getElementById('windows-layer');
  }

  function getTaskbarContainer() {
    return document.getElementById('taskbar-windows');
  }

  function renderTaskbar() {
    const container = getTaskbarContainer();
    if (!container) return;
    container.innerHTML = '';

    windows.forEach(function (win) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'win-btn taskbar-win-btn' + (win.id === focusedId && !win.minimized ? ' active' : '');
      btn.title = win.title;
      btn.innerHTML = `${win.icon || ''}<span class="taskbar-win-label">${escapeHtml(win.title)}</span>`;
      btn.addEventListener('click', function () {
        if (win.minimized) {
          restoreWindow(win.id);
        } else if (focusedId === win.id) {
          minimizeWindow(win.id);
        } else {
          focusWindow(win.id);
        }
      });
      container.appendChild(btn);
    });
  }

  function focusWindow(id) {
    const win = windows.get(id);
    if (!win) return;
    if (win.minimized) {
      win.minimized = false;
      win.el.classList.remove('minimized');
    }
    windows.forEach(function (w) {
      w.el.classList.remove('focused');
    });
    zCounter += 1;
    win.el.style.zIndex = String(zCounter);
    win.el.classList.add('focused');
    focusedId = id;
    renderTaskbar();
    if (global.RetroOS.Telemetry) {
      global.RetroOS.Telemetry.setState({ activeWindow: win.title });
    }
    if (typeof win.onFocus === 'function') win.onFocus();
  }

  function minimizeWindow(id) {
    const win = windows.get(id);
    if (!win) return;
    win.minimized = true;
    win.el.classList.add('minimized');
    win.el.classList.remove('focused');
    if (focusedId === id) {
      focusedId = null;
      // Foca próxima janela visível no topo
      let topWin = null;
      windows.forEach(function (w) {
        if (!w.minimized && (!topWin || Number(w.el.style.zIndex) > Number(topWin.el.style.zIndex))) {
          topWin = w;
        }
      });
      if (topWin) focusWindow(topWin.id);
    }
    renderTaskbar();
  }

  function restoreWindow(id) {
    const win = windows.get(id);
    if (!win) return;
    win.minimized = false;
    win.el.classList.remove('minimized');
    focusWindow(id);
  }

  function toggleMaximizeWindow(id) {
    const win = windows.get(id);
    if (!win) return;
    win.maximized = !win.maximized;
    win.el.classList.toggle('maximized', win.maximized);
    focusWindow(id);
    if (typeof win.onResize === 'function') win.onResize();
  }

  function closeWindow(id) {
    const win = windows.get(id);
    if (!win) return;
    if (typeof win.onBeforeClose === 'function') {
      const allow = win.onBeforeClose();
      if (allow === false) return;
    }
    if (typeof win.onClose === 'function') win.onClose();
    if (global.RetroOS.Telemetry) {
      global.RetroOS.Telemetry.send('win_close', `Fechou janela: ${win.title}`, {
        category: 'nav',
        activeWindow: 'Área de Trabalho'
      });
    }
    win.el.remove();
    windows.delete(id);
    if (focusedId === id) {
      focusedId = null;
      let topWin = null;
      windows.forEach(function (w) {
        if (!w.minimized && (!topWin || Number(w.el.style.zIndex) > Number(topWin.el.style.zIndex))) {
          topWin = w;
        }
      });
      if (topWin) focusWindow(topWin.id);
    }
    renderTaskbar();
  }

  function updateTitle(id, newTitle) {
    const win = windows.get(id);
    if (!win) return;
    win.title = newTitle;
    const titleEl = win.el.querySelector('.win-titlebar-text');
    if (titleEl) titleEl.textContent = newTitle;
    renderTaskbar();
  }

  function open(opts) {
    const id = 'win-' + (winIdCounter++);
    const layer = getLayer();
    const vw = window.innerWidth;
    const vh = window.innerHeight - 30;

    const width = Math.min(opts.width || 680, vw - 24);
    const height = Math.min(opts.height || 460, vh - 24);

    cascadeOffset = (cascadeOffset + 26) % 130;
    const left = opts.left !== undefined ? opts.left : Math.max(16, Math.min(90 + cascadeOffset, vw - width - 16));
    const top = opts.top !== undefined ? opts.top : Math.max(12, Math.min(28 + cascadeOffset, vh - height - 16));

    const el = document.createElement('div');
    el.className = 'win-window win-raised';
    el.dataset.winId = id;
    el.style.width = width + 'px';
    el.style.height = height + 'px';
    el.style.left = left + 'px';
    el.style.top = top + 'px';

    el.innerHTML = `
      <div class="win-titlebar">
        <div class="win-titlebar-left">
          <span class="win-titlebar-icon">${opts.icon || ''}</span>
          <span class="win-titlebar-text">${escapeHtml(opts.title || 'Janela')}</span>
        </div>
        <div class="win-titlebar-controls">
          <button type="button" class="win-btn win-ctrl-btn" data-act="min" title="Minimizar">_</button>
          <button type="button" class="win-btn win-ctrl-btn" data-act="max" title="Maximizar / Restaurar">□</button>
          <button type="button" class="win-btn win-ctrl-btn" data-act="close" title="Fechar">✕</button>
        </div>
      </div>
      <div class="win-body"></div>
      <div class="win-resize-handle" title="Redimensionar"></div>
    `;

    const winObj = {
      id: id,
      appType: opts.appType || 'generic',
      title: opts.title || 'Janela',
      icon: opts.icon || '',
      el: el,
      bodyEl: el.querySelector('.win-body'),
      minimized: false,
      maximized: false,
      onClose: opts.onClose || null,
      onBeforeClose: opts.onBeforeClose || null,
      onFocus: opts.onFocus || null,
      onResize: opts.onResize || null
    };

    windows.set(id, winObj);
    layer.appendChild(el);

    el.addEventListener('mousedown', function () {
      focusWindow(id);
    });

    // Controles da barra de título
    const controls = el.querySelector('.win-titlebar-controls');
    controls.addEventListener('mousedown', function (e) { e.stopPropagation(); });
    controls.addEventListener('click', function (e) {
      const btn = e.target.closest('button[data-act]');
      if (!btn) return;
      const act = btn.dataset.act;
      if (act === 'min') minimizeWindow(id);
      else if (act === 'max') toggleMaximizeWindow(id);
      else if (act === 'close') closeWindow(id);
    });

    // Arrastar janela pela barra de título
    const titlebar = el.querySelector('.win-titlebar');
    titlebar.addEventListener('dblclick', function (e) {
      if (e.target.closest('.win-titlebar-controls')) return;
      toggleMaximizeWindow(id);
    });

    titlebar.addEventListener('mousedown', function (e) {
      if (e.button !== 0 || e.target.closest('.win-titlebar-controls')) return;
      if (winObj.maximized) return;
      focusWindow(id);
      const startX = e.clientX;
      const startY = e.clientY;
      const origLeft = el.offsetLeft;
      const origTop = el.offsetTop;

      function onMove(ev) {
        const maxTop = window.innerHeight - 62;
        const maxLeft = window.innerWidth - 80;
        const nextLeft = Math.max(-el.offsetWidth + 90, Math.min(origLeft + (ev.clientX - startX), maxLeft));
        const nextTop = Math.max(0, Math.min(origTop + (ev.clientY - startY), maxTop));
        el.style.left = nextLeft + 'px';
        el.style.top = nextTop + 'px';
      }
      function onUp() {
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
      }
      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
    });

    // Redimensionar pelo canto inferior direito
    const resizer = el.querySelector('.win-resize-handle');
    resizer.addEventListener('mousedown', function (e) {
      if (e.button !== 0 || winObj.maximized) return;
      e.stopPropagation();
      focusWindow(id);
      const startX = e.clientX;
      const startY = e.clientY;
      const startW = el.offsetWidth;
      const startH = el.offsetHeight;

      function onMove(ev) {
        const nextW = Math.max(340, Math.min(startW + (ev.clientX - startX), window.innerWidth - el.offsetLeft));
        const nextH = Math.max(240, Math.min(startH + (ev.clientY - startY), window.innerHeight - 30 - el.offsetTop));
        el.style.width = nextW + 'px';
        el.style.height = nextH + 'px';
        if (typeof winObj.onResize === 'function') winObj.onResize();
      }
      function onUp() {
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
      }
      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
    });

    if (opts.maximized) {
      toggleMaximizeWindow(id);
    } else {
      focusWindow(id);
    }

    if (global.RetroOS.Sound) global.RetroOS.Sound.playOpen();
    return winObj;
  }

  /* ========================================================================
     Menu de Contexto Global
     ======================================================================== */

  function hideContextMenu() {
    const cm = document.getElementById('context-menu');
    if (cm) {
      cm.classList.add('hidden');
      cm.innerHTML = '';
    }
  }

  function showContextMenu(x, y, items) {
    const cm = document.getElementById('context-menu');
    if (!cm) return;
    cm.innerHTML = '';

    items.forEach(function (item) {
      if (item.divider) {
        const div = document.createElement('div');
        div.className = 'menu-divider';
        cm.appendChild(div);
        return;
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'menu-action';
      btn.disabled = Boolean(item.disabled);
      btn.innerHTML = `<span>${escapeHtml(item.label)}</span>${item.shortcut ? `<span class="menu-shortcut">${escapeHtml(item.shortcut)}</span>` : ''}`;
      btn.addEventListener('click', function () {
        hideContextMenu();
        if (typeof item.onClick === 'function') item.onClick();
      });
      cm.appendChild(btn);
    });

    cm.classList.remove('hidden');
    const rect = cm.getBoundingClientRect();
    const posX = Math.min(x, window.innerWidth - rect.width - 6);
    const posY = Math.min(y, window.innerHeight - 36 - rect.height);
    cm.style.left = Math.max(4, posX) + 'px';
    cm.style.top = Math.max(4, posY) + 'px';
  }

  document.addEventListener('mousedown', function (e) {
    if (!e.target.closest('#context-menu')) hideContextMenu();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') hideContextMenu();
  });

  /* ========================================================================
     Diálogos Modais Win98 (alert, confirm, prompt, openFileDialog, saveFileDialog)
     ======================================================================== */

  function showModal(title, contentBuilder, wide) {
    const layer = document.getElementById('modal-layer');
    layer.innerHTML = '';
    layer.classList.remove('hidden');

    const box = document.createElement('div');
    box.className = 'modal-box win-raised' + (wide ? ' modal-box-wide' : '');
    box.innerHTML = `
      <div class="lock-titlebar">
        <span class="lock-titlebar-left">${escapeHtml(title)}</span>
        <button type="button" class="win-btn win-ctrl-btn" data-modal-close="1">✕</button>
      </div>
      <div class="modal-content"></div>
    `;
    layer.appendChild(box);

    function close() {
      layer.classList.add('hidden');
      layer.innerHTML = '';
    }

    box.querySelector('[data-modal-close]').addEventListener('click', function () {
      if (typeof onDismiss === 'function') onDismiss();
      close();
    });

    let onDismiss = null;
    contentBuilder(box.querySelector('.modal-content'), close, function setDismiss(fn) {
      onDismiss = fn;
    });
  }

  function alertDialog(title, message) {
    return new Promise(function (resolve) {
      showModal(title || 'Aviso', function (body, close, setDismiss) {
        setDismiss(function () { resolve(); });
        body.innerHTML = `
          <p class="modal-message">${escapeHtml(message)}</p>
          <div class="modal-actions">
            <button type="button" class="win-btn win-btn-primary">OK</button>
          </div>
        `;
        const okBtn = body.querySelector('button');
        okBtn.addEventListener('click', function () { close(); resolve(); });
        okBtn.focus();
      });
    });
  }

  function confirmDialog(title, message) {
    return new Promise(function (resolve) {
      showModal(title || 'Confirmação', function (body, close, setDismiss) {
        setDismiss(function () { resolve(false); });
        body.innerHTML = `
          <p class="modal-message">${escapeHtml(message)}</p>
          <div class="modal-actions">
            <button type="button" class="win-btn win-btn-primary" data-ok="1">Sim</button>
            <button type="button" class="win-btn" data-cancel="1">Não</button>
          </div>
        `;
        body.querySelector('[data-ok]').addEventListener('click', function () { close(); resolve(true); });
        body.querySelector('[data-cancel]').addEventListener('click', function () { close(); resolve(false); });
        body.querySelector('[data-ok]').focus();
      });
    });
  }

  function promptDialog(title, message, defaultValue) {
    return new Promise(function (resolve) {
      showModal(title || 'Entrada', function (body, close, setDismiss) {
        setDismiss(function () { resolve(null); });
        body.innerHTML = `
          <p class="modal-message">${escapeHtml(message)}</p>
          <input type="text" class="win-input" style="width:100%" value="${escapeHtml(defaultValue || '')}" />
          <div class="modal-actions">
            <button type="button" class="win-btn win-btn-primary" data-ok="1">OK</button>
            <button type="button" class="win-btn" data-cancel="1">Cancelar</button>
          </div>
        `;
        const inp = body.querySelector('input');
        function submit() {
          const val = inp.value;
          close();
          resolve(val);
        }
        body.querySelector('[data-ok]').addEventListener('click', submit);
        body.querySelector('[data-cancel]').addEventListener('click', function () { close(); resolve(null); });
        inp.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') submit();
          if (e.key === 'Escape') { close(); resolve(null); }
        });
        inp.focus();
        inp.select();
      });
    });
  }

  function vfsFileDialog(opts) {
    const VFS = global.RetroOS.VFS;
    const mode = opts.mode || 'open'; // 'open' | 'save'
    const extFilter = (opts.ext || '').toLowerCase();
    let currentDir = VFS.normalizePath(opts.startDir || 'C:\\Documentos');
    let selectedPath = null;

    return new Promise(function (resolve) {
      showModal(opts.title || (mode === 'open' ? 'Abrir Arquivo' : 'Salvar Como'), function (body, close, setDismiss) {
        setDismiss(function () { resolve(null); });

        body.innerHTML = `
          <div style="display:flex;align-items:center;gap:6px;margin-bottom:6px;">
            <label style="font-size:11px;">Pasta:</label>
            <input type="text" class="win-input" data-dir-input style="flex:1" readonly />
            <button type="button" class="win-btn" data-up-btn>Acima</button>
          </div>
          <div class="vfs-dialog-list win-sunken" data-list></div>
          <div style="display:flex;align-items:center;gap:6px;margin-top:8px;">
            <label style="font-size:11px;width:95px;">Nome do arquivo:</label>
            <input type="text" class="win-input" data-name-input style="flex:1" value="${escapeHtml(opts.defaultName || '')}" />
          </div>
          <div class="modal-actions">
            <button type="button" class="win-btn win-btn-primary" data-ok>${mode === 'open' ? 'Abrir' : 'Salvar'}</button>
            <button type="button" class="win-btn" data-cancel>Cancelar</button>
          </div>
        `;

        const dirInput = body.querySelector('[data-dir-input]');
        const listEl = body.querySelector('[data-list]');
        const nameInput = body.querySelector('[data-name-input]');

        function renderList() {
          dirInput.value = currentDir;
          listEl.innerHTML = '';
          selectedPath = null;
          const entries = VFS.listDir(currentDir).sort(function (a, b) {
            if (a.node.type !== b.node.type) return a.node.type === 'folder' ? -1 : 1;
            return a.name.localeCompare(b.name, 'pt-BR');
          });

          entries.forEach(function (entry) {
            if (entry.node.type === 'file' && extFilter && (entry.node.ext || '').toLowerCase() !== extFilter) {
              return;
            }
            const row = document.createElement('div');
            row.className = 'vfs-dialog-item';
            row.innerHTML = `${global.RetroOS.getIconForNode(entry.node)}<span>${escapeHtml(entry.name)}</span>`;
            row.addEventListener('click', function () {
              listEl.querySelectorAll('.vfs-dialog-item').forEach(function (el) { el.classList.remove('selected'); });
              row.classList.add('selected');
              selectedPath = entry.path;
              if (entry.node.type === 'file') {
                nameInput.value = entry.name;
              }
            });
            row.addEventListener('dblclick', function () {
              if (entry.node.type === 'folder') {
                currentDir = entry.path;
                renderList();
              } else {
                close();
                resolve(entry.path);
              }
            });
            listEl.appendChild(row);
          });
        }

        body.querySelector('[data-up-btn]').addEventListener('click', function () {
          currentDir = VFS.getParentPath(currentDir);
          renderList();
        });

        function confirmSelection() {
          if (mode === 'open') {
            if (selectedPath) {
              const node = VFS.getNode(selectedPath);
              if (node && node.type === 'folder') {
                currentDir = selectedPath;
                renderList();
                return;
              }
              close();
              resolve(selectedPath);
              return;
            }
            const typed = nameInput.value.trim();
            if (typed) {
              const candidate = VFS.joinPath(currentDir, typed);
              if (VFS.getNode(candidate)) {
                close();
                resolve(candidate);
              }
            }
          } else {
            let fname = nameInput.value.trim();
            if (!fname) return;
            if (extFilter && !fname.toLowerCase().endsWith('.' + extFilter)) {
              fname += '.' + extFilter;
            }
            close();
            resolve(VFS.joinPath(currentDir, fname));
          }
        }

        body.querySelector('[data-ok]').addEventListener('click', confirmSelection);
        body.querySelector('[data-cancel]').addEventListener('click', function () { close(); resolve(null); });
        nameInput.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') confirmSelection();
          if (e.key === 'Escape') { close(); resolve(null); }
        });

        renderList();
        nameInput.focus();
      }, true);
    });
  }

  global.RetroOS.WM = {
    open: open,
    focusWindow: focusWindow,
    minimizeWindow: minimizeWindow,
    restoreWindow: restoreWindow,
    toggleMaximizeWindow: toggleMaximizeWindow,
    closeWindow: closeWindow,
    updateTitle: updateTitle,
    showContextMenu: showContextMenu,
    hideContextMenu: hideContextMenu,
    alert: alertDialog,
    confirm: confirmDialog,
    prompt: promptDialog,
    vfsFileDialog: vfsFileDialog
  };
})(window);
