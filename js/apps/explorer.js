/* ==========================================================================
   RPG OS 98 — Explorador de Arquivos (Interface Própria Windows 98)
   ========================================================================== */

(function (global) {
  'use strict';

  global.RetroOS = global.RetroOS || {};

  function open(startPath) {
    const VFS = global.RetroOS.VFS;
    const WM = global.RetroOS.WM;
    const Icons = global.RetroOS.Icons;
    const esc = global.RetroOS.Utils.escapeHtml;

    let currentPath = VFS.normalizePath(startPath || 'C:\\Documentos');
    if (!VFS.getNode(currentPath)) currentPath = 'C:';

    const history = [currentPath];
    let historyIdx = 0;
    let viewMode = 'icons'; // 'icons' | 'details'
    let sortBy = 'name';    // 'name' | 'size' | 'type' | 'modified'
    let sortAsc = true;
    let selectedPath = null;
    let filterText = '';

    const win = WM.open({
      appType: 'explorer',
      title: `Explorador de Arquivos - ${currentPath}`,
      icon: Icons.explorer,
      width: 760,
      height: 490
    });

    win.bodyEl.innerHTML = `
      <div class="app-menubar" data-menubar>
        <div class="app-menu-item">
          <button type="button" class="app-menu-trigger">Arquivo</button>
          <div class="app-dropdown win-raised">
            <button type="button" class="menu-action" data-cmd="newFolder"><span>Nova Pasta</span></button>
            <button type="button" class="menu-action" data-cmd="newTxt"><span>Novo Documento de Texto (.txt)</span></button>
            <button type="button" class="menu-action" data-cmd="newXls"><span>Nova Planilha Excel (.xls)</span></button>
            <div class="menu-divider"></div>
            <button type="button" class="menu-action" data-cmd="openSelected"><span>Abrir Selecionado</span></button>
            <button type="button" class="menu-action" data-cmd="renameSelected"><span>Renomear</span><span class="menu-shortcut">F2</span></button>
            <button type="button" class="menu-action" data-cmd="deleteSelected"><span>Excluir</span><span class="menu-shortcut">Del</span></button>
            <div class="menu-divider"></div>
            <button type="button" class="menu-action" data-cmd="close"><span>Fechar</span></button>
          </div>
        </div>
        <div class="app-menu-item">
          <button type="button" class="app-menu-trigger">Exibir</button>
          <div class="app-dropdown win-raised">
            <button type="button" class="menu-action" data-cmd="viewIcons"><span>Ícones Grandes</span></button>
            <button type="button" class="menu-action" data-cmd="viewDetails"><span>Detalhes</span></button>
            <div class="menu-divider"></div>
            <button type="button" class="menu-action" data-cmd="refresh"><span>Atualizar</span><span class="menu-shortcut">F5</span></button>
          </div>
        </div>
        <div class="app-menu-item">
          <button type="button" class="app-menu-trigger">Ir</button>
          <div class="app-dropdown win-raised">
            <button type="button" class="menu-action" data-cmd="goBack"><span>Voltar</span></button>
            <button type="button" class="menu-action" data-cmd="goForward"><span>Avançar</span></button>
            <button type="button" class="menu-action" data-cmd="goUp"><span>Um nível acima</span></button>
            <div class="menu-divider"></div>
            <button type="button" class="menu-action" data-cmd="goRoot"><span>Disco Local (C:)</span></button>
            <button type="button" class="menu-action" data-cmd="goDocs"><span>Documentos</span></button>
            <button type="button" class="menu-action" data-cmd="goDesktop"><span>Área de Trabalho</span></button>
            <button type="button" class="menu-action" data-cmd="goTrash"><span>Lixeira</span></button>
          </div>
        </div>
        <div class="app-menu-item">
          <button type="button" class="app-menu-trigger">Ajuda</button>
          <div class="app-dropdown win-raised">
            <button type="button" class="menu-action" data-cmd="about"><span>Sobre o Explorador</span></button>
          </div>
        </div>
      </div>

      <div class="app-toolbar" data-toolbar>
        <button type="button" class="tool-btn" data-cmd="goBack" title="Voltar">${Icons.back}<span>Voltar</span></button>
        <button type="button" class="tool-btn" data-cmd="goForward" title="Avançar">${Icons.forward}</button>
        <button type="button" class="tool-btn" data-cmd="goUp" title="Pasta acima">${Icons.up}<span>Acima</span></button>
        <div class="tool-sep"></div>
        <button type="button" class="tool-btn" data-cmd="newFolder" title="Criar nova pasta">${Icons.newFolder}<span>Nova Pasta</span></button>
        <button type="button" class="tool-btn" data-cmd="newTxt" title="Criar novo arquivo .txt">${Icons.newDoc}<span>.txt</span></button>
        <button type="button" class="tool-btn" data-cmd="newXls" title="Criar nova planilha .xls">${Icons.excel}<span>.xls</span></button>
        <button type="button" class="tool-btn" data-cmd="deleteSelected" title="Excluir item selecionado">${Icons.del}<span>Excluir</span></button>
        <button type="button" class="tool-btn hidden" data-cmd="restoreSelected" title="Restaurar arquivo da Lixeira">${Icons.restore}<span>Restaurar</span></button>
        <div class="tool-sep"></div>
        <button type="button" class="tool-btn" data-cmd="viewIcons" title="Ícones Grandes">${Icons.viewIcons}</button>
        <button type="button" class="tool-btn" data-cmd="viewDetails" title="Detalhes">${Icons.viewDetails}</button>
      </div>

      <div class="explorer-addressbar">
        <label>Endereço:</label>
        <input type="text" class="win-input explorer-path-input" data-path-input />
        <button type="button" class="win-btn" data-cmd="goTypedPath" style="min-height:21px;padding:1px 8px;">Ir</button>
        <input type="text" class="win-input explorer-filter-input" data-filter-input placeholder="Filtrar nesta pasta..." />
      </div>

      <div class="explorer-main">
        <div class="explorer-tree win-sunken" data-tree></div>
        <div class="explorer-content win-sunken" data-content></div>
      </div>

      <div class="app-statusbar">
        <span class="status-pane status-pane-grow" data-status-left></span>
        <span class="status-pane" data-status-right></span>
      </div>
    `;

    const menubar = win.bodyEl.querySelector('[data-menubar]');
    const toolbar = win.bodyEl.querySelector('[data-toolbar]');
    const pathInput = win.bodyEl.querySelector('[data-path-input]');
    const filterInput = win.bodyEl.querySelector('[data-filter-input]');
    const treeEl = win.bodyEl.querySelector('[data-tree]');
    const contentEl = win.bodyEl.querySelector('[data-content]');
    const statusLeft = win.bodyEl.querySelector('[data-status-left]');
    const statusRight = win.bodyEl.querySelector('[data-status-right]');
    const restoreBtn = toolbar.querySelector('[data-cmd="restoreSelected"]');

    function closeMenus() {
      menubar.querySelectorAll('.app-menu-item').forEach(function (m) { m.classList.remove('open'); });
    }

    function navigate(nextPath, pushHistory) {
      const norm = VFS.normalizePath(nextPath);
      const node = VFS.getNode(norm);
      if (!node || node.type !== 'folder') {
        WM.alert('Explorador de Arquivos', `A pasta "${norm}" não foi encontrada.`);
        return;
      }
      currentPath = norm;
      selectedPath = null;
      filterText = '';
      filterInput.value = '';
      if (pushHistory !== false) {
        history.splice(historyIdx + 1);
        history.push(norm);
        historyIdx = history.length - 1;
      }
      renderAll();
      if (global.RetroOS.Telemetry) {
        global.RetroOS.Telemetry.send('open_folder', `Abriu pasta: ${norm}`, {
          category: 'nav',
          activeWindow: `Explorador - ${norm}`,
          currentLocation: norm
        });
      }
    }

    function updateToolbarState() {
      const backBtn = toolbar.querySelector('[data-cmd="goBack"]');
      const fwdBtn = toolbar.querySelector('[data-cmd="goForward"]');
      const upBtn = toolbar.querySelector('[data-cmd="goUp"]');
      const iconsBtn = toolbar.querySelector('[data-cmd="viewIcons"]');
      const detailsBtn = toolbar.querySelector('[data-cmd="viewDetails"]');

      backBtn.disabled = historyIdx <= 0;
      fwdBtn.disabled = historyIdx >= history.length - 1;
      upBtn.disabled = currentPath === 'C:';
      iconsBtn.classList.toggle('active', viewMode === 'icons');
      detailsBtn.classList.toggle('active', viewMode === 'details');

      const inTrash = currentPath.toLowerCase() === 'c:\\lixeira';
      restoreBtn.classList.toggle('hidden', !inTrash);
      restoreBtn.disabled = !selectedPath;
    }

    function renderTree() {
      const treeData = VFS.getFolderTree();
      treeEl.innerHTML = '';

      function renderNode(item, depth) {
        const row = document.createElement('div');
        const isActive = item.path.toLowerCase() === currentPath.toLowerCase();
        row.className = 'tree-item' + (isActive ? ' active' : '');
        row.style.paddingLeft = (4 + depth * 14) + 'px';
        const icon = item.path === 'C:'
          ? Icons.drive
          : (item.path.toLowerCase() === 'c:\\lixeira' ? Icons.trash : (isActive ? Icons.folderOpen : Icons.folder));
        row.innerHTML = `${icon}<span>${esc(item.name)}</span>`;
        row.addEventListener('click', function () {
          navigate(item.path, true);
        });
        treeEl.appendChild(row);
        item.children.forEach(function (child) {
          renderNode(child, depth + 1);
        });
      }

      renderNode(treeData, 0);
    }

    function getSortedEntries() {
      const entries = VFS.searchInDir(currentPath, filterText);
      return entries.sort(function (a, b) {
        // Pastas sempre primeiro
        if (a.node.type !== b.node.type) return a.node.type === 'folder' ? -1 : 1;
        let cmp = 0;
        if (sortBy === 'name') {
          cmp = a.name.localeCompare(b.name, 'pt-BR');
        } else if (sortBy === 'size') {
          cmp = VFS.getNodeSizeKB(a.node) - VFS.getNodeSizeKB(b.node);
        } else if (sortBy === 'type') {
          cmp = VFS.getFileTypeLabel(a.node).localeCompare(VFS.getFileTypeLabel(b.node), 'pt-BR');
        } else if (sortBy === 'modified') {
          cmp = String(a.node.modified || '').localeCompare(String(b.node.modified || ''));
        }
        return sortAsc ? cmp : -cmp;
      });
    }

    function openEntry(entry) {
      if (!entry) return;
      if (entry.node.type === 'folder') {
        navigate(entry.path, true);
      } else if (typeof global.RetroOS.openFile === 'function') {
        global.RetroOS.openFile(entry.path);
      }
    }

    function showItemContextMenu(e, entry) {
      e.preventDefault();
      e.stopPropagation();
      selectedPath = entry.path;
      renderContent();

      const inTrash = currentPath.toLowerCase() === 'c:\\lixeira';
      const items = [
        { label: 'Abrir', onClick: function () { openEntry(entry); } },
        { divider: true }
      ];
      if (inTrash) {
        items.push({
          label: 'Restaurar para pasta original',
          onClick: function () {
            VFS.restoreNode(entry.name);
            selectedPath = null;
          }
        });
      }
      items.push(
        { label: 'Renomear', shortcut: 'F2', onClick: function () { runCmd('renameSelected'); } },
        { label: inTrash ? 'Excluir permanentemente' : 'Enviar para Lixeira', shortcut: 'Del', onClick: function () { runCmd('deleteSelected'); } },
        { divider: true },
        {
          label: 'Propriedades',
          onClick: function () {
            const extra = entry.node.originalPath ? `\nPasta original: ${entry.node.originalPath}` : '';
            WM.alert(
              `Propriedades de ${entry.name}`,
              `Nome: ${entry.name}\nTipo: ${VFS.getFileTypeLabel(entry.node)}\nCaminho: ${entry.path}\nTamanho: ${entry.node.type === 'folder' ? VFS.getNodeSizeKB(entry.node) + ' item(ns)' : VFS.getNodeSizeKB(entry.node) + ' KB'}\nModificado: ${entry.node.modified || '14/10/1999'}${extra}`
            );
          }
        }
      );

      WM.showContextMenu(e.clientX, e.clientY, items);
    }

    function renderContent() {
      const entries = getSortedEntries();
      contentEl.innerHTML = '';

      if (entries.length === 0) {
        contentEl.innerHTML = `<div class="explorer-empty">${filterText ? 'Nenhum arquivo corresponde ao filtro.' : 'Esta pasta está vazia.'}</div>`;
      } else if (viewMode === 'icons') {
        const grid = document.createElement('div');
        grid.className = 'explorer-icons-grid';

        entries.forEach(function (entry) {
          const item = document.createElement('div');
          item.className = 'explorer-icon-item' + (selectedPath === entry.path ? ' selected' : '');
          item.innerHTML = `${global.RetroOS.getIconForNode(entry.node)}<span class="explorer-icon-name">${esc(entry.name)}</span>`;
          item.addEventListener('click', function (e) {
            e.stopPropagation();
            selectedPath = entry.path;
            renderContent();
            updateToolbarState();
          });
          item.addEventListener('dblclick', function (e) {
            e.stopPropagation();
            openEntry(entry);
          });
          item.addEventListener('contextmenu', function (e) {
            showItemContextMenu(e, entry);
          });
          grid.appendChild(item);
        });
        contentEl.appendChild(grid);
      } else {
        const table = document.createElement('table');
        table.className = 'explorer-details-table';
        const arrow = sortAsc ? ' ▲' : ' ▼';
        table.innerHTML = `
          <thead>
            <tr>
              <th data-sort="name">Nome${sortBy === 'name' ? arrow : ''}</th>
              <th data-sort="size" style="width:85px;">Tamanho${sortBy === 'size' ? arrow : ''}</th>
              <th data-sort="type" style="width:185px;">Tipo${sortBy === 'type' ? arrow : ''}</th>
              <th data-sort="modified" style="width:125px;">Modificado${sortBy === 'modified' ? arrow : ''}</th>
            </tr>
          </thead>
          <tbody></tbody>
        `;
        table.querySelectorAll('th[data-sort]').forEach(function (th) {
          th.addEventListener('click', function () {
            const key = th.dataset.sort;
            if (sortBy === key) sortAsc = !sortAsc;
            else { sortBy = key; sortAsc = true; }
            renderContent();
          });
        });

        const tbody = table.querySelector('tbody');
        entries.forEach(function (entry) {
          const tr = document.createElement('tr');
          if (selectedPath === entry.path) tr.className = 'selected';
          const sizeText = entry.node.type === 'folder'
            ? `${VFS.getNodeSizeKB(entry.node)} itens`
            : `${VFS.getNodeSizeKB(entry.node)} KB`;
          tr.innerHTML = `
            <td><div class="explorer-detail-name">${global.RetroOS.getIconForNode(entry.node)}<span>${esc(entry.name)}</span></div></td>
            <td>${esc(sizeText)}</td>
            <td>${esc(VFS.getFileTypeLabel(entry.node))}</td>
            <td>${esc(entry.node.modified || '14/10/1999')}</td>
          `;
          tr.addEventListener('click', function (e) {
            e.stopPropagation();
            selectedPath = entry.path;
            renderContent();
            updateToolbarState();
          });
          tr.addEventListener('dblclick', function (e) {
            e.stopPropagation();
            openEntry(entry);
          });
          tr.addEventListener('contextmenu', function (e) {
            showItemContextMenu(e, entry);
          });
          tbody.appendChild(tr);
        });
        contentEl.appendChild(table);
      }

      // Status bar
      let totalKB = 0;
      entries.forEach(function (en) {
        if (en.node.type === 'file') totalKB += VFS.getNodeSizeKB(en.node);
      });
      statusLeft.textContent = selectedPath
        ? `Selecionado: ${VFS.getBaseName(selectedPath)} (${entries.length} objeto(s) na pasta)`
        : `${entries.length} objeto(s)`;
      statusRight.textContent = `${totalKB} KB`;
    }

    function renderAll() {
      pathInput.value = currentPath;
      WM.updateTitle(win.id, `Explorador de Arquivos - ${currentPath}`);
      updateToolbarState();
      renderTree();
      renderContent();
    }

    async function runCmd(cmd) {
      closeMenus();
      if (cmd === 'goBack' && historyIdx > 0) {
        historyIdx--;
        navigate(history[historyIdx], false);
      } else if (cmd === 'goForward' && historyIdx < history.length - 1) {
        historyIdx++;
        navigate(history[historyIdx], false);
      } else if (cmd === 'goUp') {
        navigate(VFS.getParentPath(currentPath), true);
      } else if (cmd === 'goRoot') {
        navigate('C:', true);
      } else if (cmd === 'goDocs') {
        navigate('C:\\Documentos', true);
      } else if (cmd === 'goDesktop') {
        navigate('C:\\Area_de_Trabalho', true);
      } else if (cmd === 'goTrash') {
        navigate('C:\\Lixeira', true);
      } else if (cmd === 'goTypedPath') {
        navigate(pathInput.value, true);
      } else if (cmd === 'viewIcons') {
        viewMode = 'icons';
        renderAll();
      } else if (cmd === 'viewDetails') {
        viewMode = 'details';
        renderAll();
      } else if (cmd === 'refresh') {
        renderAll();
      } else if (cmd === 'newFolder') {
        const name = await WM.prompt('Nova Pasta', 'Digite o nome da nova pasta:', 'Nova_Pasta');
        if (!name) return;
        const res = VFS.createFolder(currentPath, name);
        if (!res.ok) WM.alert('Erro', res.error);
      } else if (cmd === 'newTxt') {
        const name = await WM.prompt('Novo Documento de Texto', 'Nome do arquivo (.txt):', 'Nota_Investigacao.txt');
        if (!name) return;
        const res = VFS.createFile(currentPath, name, 'txt', '');
        if (!res.ok) WM.alert('Erro', res.error);
        else if (global.RetroOS.openFile) global.RetroOS.openFile(res.path);
      } else if (cmd === 'newXls') {
        const name = await WM.prompt('Nova Planilha Excel', 'Nome da planilha (.xls):', 'Nova_Planilha.xls');
        if (!name) return;
        const wb = global.RetroOS.ExcelEngine.createEmptyWorkbook('Plan1');
        const res = VFS.createFile(currentPath, name, 'xls', wb);
        if (!res.ok) WM.alert('Erro', res.error);
        else if (global.RetroOS.openFile) global.RetroOS.openFile(res.path);
      } else if (cmd === 'openSelected' && selectedPath) {
        const node = VFS.getNode(selectedPath);
        if (node) openEntry({ path: selectedPath, name: VFS.getBaseName(selectedPath), node: node });
      } else if (cmd === 'renameSelected' && selectedPath) {
        const oldName = VFS.getBaseName(selectedPath);
        const nextName = await WM.prompt('Renomear', `Novo nome para "${oldName}":`, oldName);
        if (!nextName) return;
        const res = VFS.renameNode(selectedPath, nextName);
        if (!res.ok) WM.alert('Erro', res.error);
        else selectedPath = res.path;
      } else if (cmd === 'deleteSelected' && selectedPath) {
        const inTrash = currentPath.toLowerCase() === 'c:\\lixeira';
        const name = VFS.getBaseName(selectedPath);
        const ok = await WM.confirm(
          inTrash ? 'Excluir permanentemente' : 'Enviar para Lixeira',
          inTrash
            ? `Tem certeza que deseja excluir "${name}" permanentemente?`
            : `Deseja mover "${name}" para a Lixeira?`
        );
        if (!ok) return;
        const res = VFS.deleteNode(selectedPath);
        if (!res.ok) WM.alert('Erro', res.error);
        else selectedPath = null;
      } else if (cmd === 'restoreSelected' && selectedPath) {
        const name = VFS.getBaseName(selectedPath);
        const res = VFS.restoreNode(name);
        if (!res.ok) WM.alert('Erro', res.error);
        else selectedPath = null;
      } else if (cmd === 'close') {
        WM.closeWindow(win.id);
      } else if (cmd === 'about') {
        WM.alert('Sobre o Explorador de Arquivos', 'Explorador de Arquivos — RPG OS 98\nGerencie pastas, documentos de texto, imagens e planilhas Excel do terminal.');
      }
    }

    menubar.addEventListener('click', function (e) {
      const trigger = e.target.closest('.app-menu-trigger');
      if (trigger) {
        const item = trigger.parentElement;
        const wasOpen = item.classList.contains('open');
        closeMenus();
        if (!wasOpen) item.classList.add('open');
        return;
      }
      const btn = e.target.closest('[data-cmd]');
      if (btn) runCmd(btn.dataset.cmd);
    });

    toolbar.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-cmd]');
      if (btn && !btn.disabled) runCmd(btn.dataset.cmd);
    });

    win.bodyEl.querySelector('[data-cmd="goTypedPath"]').addEventListener('click', function () {
      runCmd('goTypedPath');
    });

    pathInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') runCmd('goTypedPath');
    });

    filterInput.addEventListener('input', function () {
      filterText = filterInput.value;
      renderContent();
    });

    contentEl.addEventListener('click', function () {
      selectedPath = null;
      renderContent();
      updateToolbarState();
    });

    contentEl.addEventListener('contextmenu', function (e) {
      e.preventDefault();
      WM.showContextMenu(e.clientX, e.clientY, [
        { label: 'Nova Pasta', onClick: function () { runCmd('newFolder'); } },
        { label: 'Novo Documento (.txt)', onClick: function () { runCmd('newTxt'); } },
        { label: 'Nova Planilha (.xls)', onClick: function () { runCmd('newXls'); } },
        { divider: true },
        { label: 'Exibir como Ícones', onClick: function () { runCmd('viewIcons'); } },
        { label: 'Exibir como Detalhes', onClick: function () { runCmd('viewDetails'); } },
        { divider: true },
        { label: 'Atualizar', onClick: function () { runCmd('refresh'); } }
      ]);
    });

    win.bodyEl.addEventListener('mousedown', function (e) {
      if (!e.target.closest('[data-menubar]')) closeMenus();
    });

    // Atalhos de teclado dentro da janela do Explorador
    win.el.tabIndex = -1;
    win.el.addEventListener('keydown', function (e) {
      if (e.target.tagName === 'INPUT') return;
      if (e.key === 'Delete' && selectedPath) runCmd('deleteSelected');
      else if (e.key === 'F2' && selectedPath) runCmd('renameSelected');
      else if (e.key === 'F5') { e.preventDefault(); runCmd('refresh'); }
      else if (e.key === 'Enter' && selectedPath) runCmd('openSelected');
      else if (e.key === 'Backspace') runCmd('goUp');
    });

    const unsub = VFS.onChange(function () {
      if (!VFS.getNode(currentPath)) currentPath = 'C:';
      renderAll();
    });
    win.onClose = unsub;

    renderAll();
    if (global.RetroOS.Telemetry) {
      global.RetroOS.Telemetry.send('open_folder', `Abriu pasta: ${currentPath}`, {
        category: 'nav',
        activeWindow: `Explorador - ${currentPath}`,
        currentLocation: currentPath
      });
    }
    return win;
  }

  global.RetroOS.ExplorerApp = { open: open };
})(window);
