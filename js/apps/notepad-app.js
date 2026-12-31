/* ==========================================================================
   RPG OS 98 — Bloco de Notas (.txt / .log)
   ========================================================================== */

(function (global) {
  'use strict';

  global.RetroOS = global.RetroOS || {};

  function open(filePath) {
    const VFS = global.RetroOS.VFS;
    const WM = global.RetroOS.WM;
    const Icons = global.RetroOS.Icons;

    let currentPath = filePath ? VFS.normalizePath(filePath) : null;
    let initialText = '';
    let isDirty = false;
    let wordWrap = true;

    if (currentPath) {
      const node = VFS.getNode(currentPath);
      if (node && node.type === 'file') {
        initialText = typeof node.content === 'string' ? node.content : JSON.stringify(node.content, null, 2);
      } else {
        currentPath = null;
      }
    }

    function getTitle() {
      const name = currentPath ? VFS.getBaseName(currentPath) : 'Sem título.txt';
      return `${isDirty ? '*' : ''}${name} - Bloco de Notas`;
    }

    const win = WM.open({
      appType: 'notepad',
      title: getTitle(),
      icon: Icons.txt,
      width: 580,
      height: 410
    });

    win.bodyEl.innerHTML = `
      <div class="app-menubar" data-menubar>
        <div class="app-menu-item">
          <button type="button" class="app-menu-trigger">Arquivo</button>
          <div class="app-dropdown win-raised">
            <button type="button" class="menu-action" data-cmd="new"><span>Novo</span></button>
            <button type="button" class="menu-action" data-cmd="open"><span>Abrir...</span></button>
            <button type="button" class="menu-action" data-cmd="save"><span>Salvar</span><span class="menu-shortcut">Ctrl+S</span></button>
            <button type="button" class="menu-action" data-cmd="saveAs"><span>Salvar como...</span></button>
            <div class="menu-divider"></div>
            <button type="button" class="menu-action" data-cmd="close"><span>Sair</span></button>
          </div>
        </div>
        <div class="app-menu-item">
          <button type="button" class="app-menu-trigger">Editar</button>
          <div class="app-dropdown win-raised">
            <button type="button" class="menu-action" data-cmd="selectAll"><span>Selecionar tudo</span><span class="menu-shortcut">Ctrl+A</span></button>
            <button type="button" class="menu-action" data-cmd="datetime"><span>Inserir Data/Hora</span></button>
          </div>
        </div>
        <div class="app-menu-item">
          <button type="button" class="app-menu-trigger">Formatar</button>
          <div class="app-dropdown win-raised">
            <button type="button" class="menu-action" data-cmd="wrap"><span>✓ Quebra automática de linha</span></button>
          </div>
        </div>
      </div>
      <textarea class="notepad-textarea" spellcheck="false"></textarea>
      <div class="app-statusbar">
        <span class="status-pane status-pane-grow" data-status-path></span>
        <span class="status-pane" data-status-count></span>
      </div>
    `;

    const textarea = win.bodyEl.querySelector('.notepad-textarea');
    const statusPath = win.bodyEl.querySelector('[data-status-path]');
    const statusCount = win.bodyEl.querySelector('[data-status-count]');
    const menubar = win.bodyEl.querySelector('[data-menubar]');

    textarea.value = initialText;

    function updateStatus() {
      const lines = textarea.value.split('\n').length;
      const chars = textarea.value.length;
      statusPath.textContent = currentPath || 'Novo documento (não salvo)';
      statusCount.textContent = `Linhas: ${lines} | Caracteres: ${chars}`;
      WM.updateTitle(win.id, getTitle());
    }

    async function saveFile(forceSaveAs) {
      if (!currentPath || forceSaveAs) {
        const chosen = await WM.vfsFileDialog({
          mode: 'save',
          title: 'Salvar Documento de Texto',
          ext: 'txt',
          startDir: currentPath ? VFS.getParentPath(currentPath) : 'C:\\Documentos',
          defaultName: currentPath ? VFS.getBaseName(currentPath) : 'Anotacao.txt'
        });
        if (!chosen) return;
        const parent = VFS.getParentPath(chosen);
        const base = VFS.getBaseName(chosen);
        const existing = VFS.getNode(chosen);
        if (existing) {
          VFS.updateFile(chosen, textarea.value);
        } else {
          VFS.createFile(parent, base, 'txt', textarea.value);
        }
        currentPath = chosen;
      } else {
        VFS.updateFile(currentPath, textarea.value);
      }
      isDirty = false;
      updateStatus();
      if (global.RetroOS.Telemetry) {
        global.RetroOS.Telemetry.send('save_file', `Salvou texto: ${currentPath}`, {
          category: 'files',
          currentLocation: currentPath
        });
      }
    }

    function closeMenus() {
      menubar.querySelectorAll('.app-menu-item').forEach(function (m) { m.classList.remove('open'); });
    }

    menubar.addEventListener('click', async function (e) {
      const trigger = e.target.closest('.app-menu-trigger');
      if (trigger) {
        const item = trigger.parentElement;
        const wasOpen = item.classList.contains('open');
        closeMenus();
        if (!wasOpen) item.classList.add('open');
        return;
      }
      const btn = e.target.closest('[data-cmd]');
      if (!btn) return;
      const cmd = btn.dataset.cmd;
      closeMenus();

      if (cmd === 'new') {
        currentPath = null;
        textarea.value = '';
        isDirty = false;
        updateStatus();
      } else if (cmd === 'open') {
        const chosen = await WM.vfsFileDialog({ mode: 'open', title: 'Abrir Arquivo de Texto', ext: 'txt', startDir: 'C:\\Documentos' });
        if (chosen) {
          const node = VFS.getNode(chosen);
          if (node && node.type === 'file') {
            currentPath = chosen;
            textarea.value = typeof node.content === 'string' ? node.content : '';
            isDirty = false;
            updateStatus();
          }
        }
      } else if (cmd === 'save') {
        await saveFile(false);
      } else if (cmd === 'saveAs') {
        await saveFile(true);
      } else if (cmd === 'close') {
        WM.closeWindow(win.id);
      } else if (cmd === 'selectAll') {
        textarea.focus();
        textarea.select();
      } else if (cmd === 'datetime') {
        const cfg = global.RetroOS.OS_CONFIG;
        const d = new Date();
        const stamp = `${cfg.rpgDate} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        textarea.value = textarea.value.slice(0, start) + stamp + textarea.value.slice(end);
        isDirty = true;
        updateStatus();
      } else if (cmd === 'wrap') {
        wordWrap = !wordWrap;
        textarea.classList.toggle('nowrap', !wordWrap);
        btn.innerHTML = `<span>${wordWrap ? '✓ ' : ''}Quebra automática de linha</span>`;
      }
    });

    win.bodyEl.addEventListener('mousedown', function (e) {
      if (!e.target.closest('[data-menubar]')) closeMenus();
    });

    textarea.addEventListener('input', function () {
      isDirty = true;
      updateStatus();
    });

    textarea.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        saveFile(false);
      }
    });

    updateStatus();
    textarea.focus();
    if (global.RetroOS.Telemetry && currentPath) {
      global.RetroOS.Telemetry.send('open_file', `Abriu documento: ${currentPath}`, {
        category: 'files',
        activeWindow: getTitle(),
        currentLocation: currentPath
      });
    }
    return win;
  }

  global.RetroOS.NotepadApp = { open: open };
})(window);
