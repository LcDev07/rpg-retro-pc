/* ==========================================================================
   RPG OS 98 — Microsoft Excel 98 Funcional (Interface Própria Completa)
   ========================================================================== */

(function (global) {
  'use strict';

  global.RetroOS = global.RetroOS || {};

  const DEFAULT_COLS = 18;
  const DEFAULT_ROWS = 40;
  const FILL_COLORS = ['#ffffff', '#fff3cd', '#fde8e8', '#e6f4ea', '#dce8ff', '#dfdfdf', '#ffd54f', '#ef9a9a', '#000080', '#1d6f42'];
  const TEXT_COLORS = ['#000000', '#8b0000', '#000080', '#1d6f42', '#555555', '#ffffff', '#b45309', '#6b21a8', '#0f766e', '#dc2626'];

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function open(filePath) {
    const VFS = global.RetroOS.VFS;
    const WM = global.RetroOS.WM;
    const Engine = global.RetroOS.ExcelEngine;
    const Icons = global.RetroOS.Icons;
    const esc = global.RetroOS.Utils.escapeHtml;

    let currentPath = filePath ? VFS.normalizePath(filePath) : null;
    let workbook = null;
    let isDirty = false;

    if (currentPath) {
      const node = VFS.getNode(currentPath);
      if (node && node.type === 'file' && node.content && node.content.sheets) {
        workbook = deepClone(node.content);
      } else {
        currentPath = null;
      }
    }
    if (!workbook) {
      workbook = Engine.createEmptyWorkbook('Plan1');
    }

    let sheetIdx = workbook.activeSheet || 0;
    let numCols = DEFAULT_COLS;
    let numRows = DEFAULT_ROWS;
    let activeCell = { row: 1, col: 0 };
    let selAnchor = { row: 1, col: 0 };
    let selEnd = { row: 1, col: 0 };
    let isDraggingSel = false;
    let editingCell = null; // { row, col, initialValue }
    let clipboardData = null;
    let undoStack = [];
    let redoStack = [];
    let evaluated = Engine.evaluateWorkbook(workbook);

    function getSheet() {
      if (!workbook.sheets[sheetIdx]) sheetIdx = 0;
      return workbook.sheets[sheetIdx];
    }

    function cellId(row, col) {
      return Engine.colIndexToLetter(col) + row;
    }

    function getTitle() {
      const fname = currentPath ? VFS.getBaseName(currentPath) : 'Pasta1.xls';
      return `Microsoft Excel - [${isDirty ? '*' : ''}${fname}]`;
    }

    const win = WM.open({
      appType: 'excel',
      title: getTitle(),
      icon: Icons.excel,
      width: 860,
      height: 560
    });

    win.bodyEl.innerHTML = `
      <div class="app-menubar" data-menubar>
        <div class="app-menu-item">
          <button type="button" class="app-menu-trigger">Arquivo</button>
          <div class="app-dropdown win-raised">
            <button type="button" class="menu-action" data-cmd="new"><span>Nova Planilha</span></button>
            <button type="button" class="menu-action" data-cmd="open"><span>Abrir do Computador...</span></button>
            <div class="menu-divider"></div>
            <div style="padding:2px 10px;font-size:10px;color:#555;text-transform:uppercase;">Planilhas neste PC</div>
            <div data-pc-workbooks></div>
            <div class="menu-divider"></div>
            <button type="button" class="menu-action" data-cmd="save"><span>Salvar</span><span class="menu-shortcut">Ctrl+S</span></button>
            <button type="button" class="menu-action" data-cmd="saveAs"><span>Salvar Como...</span></button>
            <button type="button" class="menu-action" data-cmd="exportCsv"><span>Exportar CSV...</span></button>
            <div class="menu-divider"></div>
            <button type="button" class="menu-action" data-cmd="close"><span>Sair</span></button>
          </div>
        </div>
        <div class="app-menu-item">
          <button type="button" class="app-menu-trigger">Editar</button>
          <div class="app-dropdown win-raised">
            <button type="button" class="menu-action" data-cmd="undo"><span>Desfazer</span><span class="menu-shortcut">Ctrl+Z</span></button>
            <button type="button" class="menu-action" data-cmd="redo"><span>Refazer</span><span class="menu-shortcut">Ctrl+Y</span></button>
            <div class="menu-divider"></div>
            <button type="button" class="menu-action" data-cmd="cut"><span>Recortar</span><span class="menu-shortcut">Ctrl+X</span></button>
            <button type="button" class="menu-action" data-cmd="copy"><span>Copiar</span><span class="menu-shortcut">Ctrl+C</span></button>
            <button type="button" class="menu-action" data-cmd="paste"><span>Colar</span><span class="menu-shortcut">Ctrl+V</span></button>
            <button type="button" class="menu-action" data-cmd="clear"><span>Limpar Células</span><span class="menu-shortcut">Del</span></button>
          </div>
        </div>
        <div class="app-menu-item">
          <button type="button" class="app-menu-trigger">Inserir</button>
          <div class="app-dropdown win-raised">
            <button type="button" class="menu-action" data-cmd="addRows"><span>+10 Linhas</span></button>
            <button type="button" class="menu-action" data-cmd="addCols"><span>+5 Colunas</span></button>
            <div class="menu-divider"></div>
            <button type="button" class="menu-action" data-cmd="addSheet"><span>Nova Aba (Planilha)</span></button>
          </div>
        </div>
        <div class="app-menu-item">
          <button type="button" class="app-menu-trigger">Formatar</button>
          <div class="app-dropdown win-raised">
            <button type="button" class="menu-action" data-cmd="bold"><span>Negrito</span><span class="menu-shortcut">Ctrl+B</span></button>
            <button type="button" class="menu-action" data-cmd="italic"><span>Itálico</span><span class="menu-shortcut">Ctrl+I</span></button>
            <div class="menu-divider"></div>
            <button type="button" class="menu-action" data-cmd="fmtGeneral"><span>Formato Geral</span></button>
            <button type="button" class="menu-action" data-cmd="fmtCurrency"><span>Moeda (R$)</span></button>
            <button type="button" class="menu-action" data-cmd="fmtPercent"><span>Porcentagem (%)</span></button>
            <button type="button" class="menu-action" data-cmd="fmtNumber"><span>Número (0,00)</span></button>
          </div>
        </div>
        <div class="app-menu-item">
          <button type="button" class="app-menu-trigger">Ajuda</button>
          <div class="app-dropdown win-raised">
            <button type="button" class="menu-action" data-cmd="formulaHelp"><span>Guia de Fórmulas...</span></button>
          </div>
        </div>
      </div>

      <div class="app-toolbar" data-toolbar>
        <button type="button" class="tool-btn" data-cmd="new" title="Nova Planilha">${Icons.newDoc}</button>
        <button type="button" class="tool-btn" data-cmd="open" title="Abrir arquivo .xls do PC">${Icons.open}</button>
        <button type="button" class="tool-btn" data-cmd="save" title="Salvar (Ctrl+S)">${Icons.save}</button>
        <div class="tool-sep"></div>
        <button type="button" class="tool-btn" data-cmd="undo" title="Desfazer (Ctrl+Z)">${Icons.undo}</button>
        <button type="button" class="tool-btn" data-cmd="redo" title="Refazer (Ctrl+Y)">${Icons.redo}</button>
        <div class="tool-sep"></div>
        <button type="button" class="tool-btn" data-cmd="bold" title="Negrito"><strong>N</strong></button>
        <button type="button" class="tool-btn" data-cmd="italic" title="Itálico"><em>I</em></button>
        <div class="tool-sep"></div>
        <button type="button" class="tool-btn" data-cmd="alignLeft" title="Alinhar à esquerda">≡E</button>
        <button type="button" class="tool-btn" data-cmd="alignCenter" title="Centralizar">≡C</button>
        <button type="button" class="tool-btn" data-cmd="alignRight" title="Alinhar à direita">≡D</button>
        <div class="tool-sep"></div>
        <button type="button" class="tool-btn" data-cmd="fmtCurrency" title="Formato Moeda (R$)">R$</button>
        <button type="button" class="tool-btn" data-cmd="fmtPercent" title="Porcentagem (%)">%</button>
        <button type="button" class="tool-btn" data-cmd="decMore" title="Aumentar casas decimais">+.0</button>
        <button type="button" class="tool-btn" data-cmd="decLess" title="Diminuir casas decimais">-.0</button>
        <div class="tool-sep"></div>
        <div class="excel-color-picker">
          <button type="button" class="tool-btn" data-palette="bg" title="Cor de preenchimento">Fundo<span class="excel-color-swatch" style="background:#fff3cd"></span></button>
          <div class="excel-palette-popover win-raised hidden" data-palette-menu="bg"></div>
        </div>
        <div class="excel-color-picker">
          <button type="button" class="tool-btn" data-palette="color" title="Cor do texto">Texto<span class="excel-color-swatch" style="background:#8b0000"></span></button>
          <div class="excel-palette-popover win-raised hidden" data-palette-menu="color"></div>
        </div>
        <div class="tool-sep"></div>
        <button type="button" class="tool-btn" data-cmd="autoSum" title="AutoSoma (Σ)"><strong>Σ</strong><span>Soma</span></button>
      </div>

      <div class="excel-formula-bar">
        <input type="text" class="win-input excel-name-box" data-name-box value="A1" title="Caixa de Nome (ex: B4)" />
        <button type="button" class="win-btn excel-fx-btn" data-cmd="formulaHelp" title="Inserir / Ver Fórmulas">fx</button>
        <input type="text" class="win-input excel-formula-input" data-formula-input placeholder="Digite um valor ou fórmula (ex: =SOMA(B2:B8))" />
      </div>

      <div class="excel-grid-wrap" data-grid-wrap></div>

      <div class="excel-sheetbar" data-sheetbar></div>

      <div class="app-statusbar">
        <span class="status-pane" data-status-mode>Pronto</span>
        <span class="status-pane status-pane-grow" data-status-file></span>
        <span class="status-pane" data-status-agg></span>
      </div>
    `;

    const menubar = win.bodyEl.querySelector('[data-menubar]');
    const toolbar = win.bodyEl.querySelector('[data-toolbar]');
    const pcWorkbooksEl = win.bodyEl.querySelector('[data-pc-workbooks]');
    const nameBox = win.bodyEl.querySelector('[data-name-box]');
    const formulaInput = win.bodyEl.querySelector('[data-formula-input]');
    const gridWrap = win.bodyEl.querySelector('[data-grid-wrap]');
    const sheetbar = win.bodyEl.querySelector('[data-sheetbar]');
    const statusMode = win.bodyEl.querySelector('[data-status-mode]');
    const statusFile = win.bodyEl.querySelector('[data-status-file]');
    const statusAgg = win.bodyEl.querySelector('[data-status-agg]');

    // Popula paletas de cores
    function buildPalette(type, colors) {
      const menu = toolbar.querySelector(`[data-palette-menu="${type}"]`);
      colors.forEach(function (hex) {
        const sw = document.createElement('div');
        sw.className = 'excel-palette-cell';
        sw.style.background = hex;
        sw.title = hex;
        sw.addEventListener('click', function () {
          menu.classList.add('hidden');
          applyStyleToSelection(function (s) {
            if (type === 'bg') s.bg = hex;
            else s.color = hex;
          });
        });
        menu.appendChild(sw);
      });
    }
    buildPalette('bg', FILL_COLORS);
    buildPalette('color', TEXT_COLORS);

    function closeMenusAndPalettes() {
      menubar.querySelectorAll('.app-menu-item').forEach(function (m) { m.classList.remove('open'); });
      toolbar.querySelectorAll('.excel-palette-popover').forEach(function (p) { p.classList.add('hidden'); });
    }

    function refreshPcWorkbooksMenu() {
      const files = VFS.findFilesByExt('xls');
      pcWorkbooksEl.innerHTML = '';
      if (files.length === 0) {
        const emptyBtn = document.createElement('button');
        emptyBtn.type = 'button';
        emptyBtn.className = 'menu-action';
        emptyBtn.disabled = true;
        emptyBtn.innerHTML = '<span>(Nenhuma planilha salva)</span>';
        pcWorkbooksEl.appendChild(emptyBtn);
        return;
      }
      files.forEach(function (f) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'menu-action';
        btn.innerHTML = `<span>${esc(f.name)}</span><span class="menu-shortcut">${esc(VFS.getBaseName(VFS.getParentPath(f.path)))}</span>`;
        btn.addEventListener('click', function () {
          closeMenusAndPalettes();
          loadWorkbookFromPath(f.path);
        });
        pcWorkbooksEl.appendChild(btn);
      });
    }

    function pushUndo() {
      undoStack.push(deepClone(workbook));
      if (undoStack.length > 40) undoStack.shift();
      redoStack = [];
    }

    function getSelectionBounds() {
      return {
        minRow: Math.min(selAnchor.row, selEnd.row),
        maxRow: Math.max(selAnchor.row, selEnd.row),
        minCol: Math.min(selAnchor.col, selEnd.col),
        maxCol: Math.max(selAnchor.col, selEnd.col)
      };
    }

    function ensureGridDimensions() {
      const sheet = getSheet();
      let maxR = DEFAULT_ROWS;
      let maxC = DEFAULT_COLS;
      Object.keys(sheet.cells || {}).forEach(function (id) {
        const p = Engine.parseCellRef(id);
        if (p) {
          if (p.row + 5 > maxR) maxR = p.row + 5;
          if (p.col + 4 > maxC) maxC = p.col + 4;
        }
      });
      numRows = Math.max(numRows, maxR);
      numCols = Math.max(numCols, maxC);
    }

    function recalculateAndRender() {
      evaluated = Engine.evaluateWorkbook(workbook);
      ensureGridDimensions();
      renderGrid();
      renderSheetTabs();
      updateBars();
      WM.updateTitle(win.id, getTitle());
    }

    function loadWorkbookFromPath(path) {
      const node = VFS.getNode(path);
      if (!node || node.type !== 'file' || !node.content || !node.content.sheets) {
        WM.alert('Microsoft Excel', 'Arquivo de planilha inválido.');
        return;
      }
      currentPath = VFS.normalizePath(path);
      workbook = deepClone(node.content);
      sheetIdx = workbook.activeSheet || 0;
      activeCell = { row: 1, col: 0 };
      selAnchor = { row: 1, col: 0 };
      selEnd = { row: 1, col: 0 };
      editingCell = null;
      isDirty = false;
      undoStack = [];
      redoStack = [];
      numCols = DEFAULT_COLS;
      numRows = DEFAULT_ROWS;
      recalculateAndRender();
      if (global.RetroOS.Telemetry) {
        global.RetroOS.Telemetry.send('open_excel', `Abriu planilha: ${currentPath}`, {
          category: 'excel',
          activeWindow: getTitle(),
          currentLocation: currentPath
        });
      }
    }

    function setCellRawValue(row, col, rawVal, recordUndo) {
      const sheet = getSheet();
      const id = cellId(row, col);
      const prev = sheet.cells[id] ? sheet.cells[id].v : '';
      if (String(prev ?? '') === String(rawVal ?? '')) return;
      if (recordUndo !== false) pushUndo();
      if (!sheet.cells[id]) sheet.cells[id] = {};
      if (rawVal === '' || rawVal === null || rawVal === undefined) {
        delete sheet.cells[id].v;
        if (!sheet.cells[id].s || Object.keys(sheet.cells[id].s).length === 0) {
          delete sheet.cells[id];
        }
      } else {
        sheet.cells[id].v = String(rawVal);
      }
      isDirty = true;
      if (global.RetroOS.Telemetry) {
        const label = currentPath ? VFS.getBaseName(currentPath) : 'Pasta1.xls';
        const valText = rawVal === '' || rawVal === null || rawVal === undefined ? '(limpou célula)' : `"${String(rawVal).slice(0, 60)}"`;
        global.RetroOS.Telemetry.send('excel_edit', `Editou ${sheet.name}!${id} em ${label} → ${valText}`, {
          category: 'excel',
          currentLocation: currentPath || 'Nova planilha'
        });
      }
    }

    function applyStyleToSelection(mutator) {
      pushUndo();
      const sheet = getSheet();
      const b = getSelectionBounds();
      for (let r = b.minRow; r <= b.maxRow; r++) {
        for (let c = b.minCol; c <= b.maxCol; c++) {
          const id = cellId(r, c);
          if (!sheet.cells[id]) sheet.cells[id] = { v: '' };
          if (!sheet.cells[id].s) sheet.cells[id].s = {};
          mutator(sheet.cells[id].s);
        }
      }
      isDirty = true;
      recalculateAndRender();
    }

    function updateBars() {
      const sheet = getSheet();
      const id = cellId(activeCell.row, activeCell.col);
      const b = getSelectionBounds();
      const isMulti = b.minRow !== b.maxRow || b.minCol !== b.maxCol;
      nameBox.value = isMulti
        ? `${cellId(b.minRow, b.minCol)}:${cellId(b.maxRow, b.maxCol)}`
        : id;

      const cell = sheet.cells[id];
      if (!editingCell) {
        formulaInput.value = cell && cell.v !== undefined ? String(cell.v) : '';
      }

      // Botões de formatação ativos
      const style = (cell && cell.s) || {};
      toolbar.querySelector('[data-cmd="bold"]').classList.toggle('active', Boolean(style.bold));
      toolbar.querySelector('[data-cmd="italic"]').classList.toggle('active', Boolean(style.italic));

      statusMode.textContent = editingCell ? 'Editar' : 'Pronto';
      statusFile.textContent = currentPath || 'Nova planilha (não salva)';

      // Estatísticas da seleção na barra de status
      const evalMap = evaluated[sheetIdx] || {};
      let sum = 0;
      let numCount = 0;
      let nonEmpty = 0;
      for (let r = b.minRow; r <= b.maxRow; r++) {
        for (let c = b.minCol; c <= b.maxCol; c++) {
          const cid = cellId(r, c);
          const v = evalMap[cid];
          if (v !== undefined && v !== '') {
            nonEmpty++;
            if (typeof v === 'number' && Number.isFinite(v)) {
              sum += v;
              numCount++;
            }
          }
        }
      }
      if (numCount > 0) {
        const avg = sum / numCount;
        statusAgg.textContent = `Soma=${Engine.formatCellValue(sum, { fmt: 'number', decimals: 2 })} | Média=${Engine.formatCellValue(avg, { fmt: 'number', decimals: 2 })} | Cont=${nonEmpty}`;
      } else {
        statusAgg.textContent = nonEmpty > 0 ? `Contagem=${nonEmpty}` : '';
      }
    }

    function commitEdit(newValue) {
      if (!editingCell) return;
      const target = editingCell;
      editingCell = null;
      setCellRawValue(target.row, target.col, newValue, true);
      recalculateAndRender();
    }

    function cancelEdit() {
      if (!editingCell) return;
      editingCell = null;
      renderGrid();
      updateBars();
    }

    function startEdit(row, col, seedText) {
      const sheet = getSheet();
      const id = cellId(row, col);
      const existing = sheet.cells[id] && sheet.cells[id].v !== undefined ? String(sheet.cells[id].v) : '';
      editingCell = {
        row: row,
        col: col,
        value: seedText !== undefined ? seedText : existing
      };
      renderGrid();
      updateBars();
      const editor = gridWrap.querySelector('.excel-cell-editor');
      if (editor) {
        editor.focus();
        editor.setSelectionRange(editor.value.length, editor.value.length);
      }
    }

    function canInsertFormulaRef(str) {
      if (!str || !str.startsWith('=')) return false;
      const trimmed = str.trimEnd();
      const lastChar = trimmed[trimmed.length - 1];
      return ['=', '(', ',', ';', '+', '-', '*', '/', '^', '<', '>', '&', ':'].includes(lastChar);
    }

    function renderGrid() {
      const scrollTop = gridWrap.scrollTop;
      const scrollLeft = gridWrap.scrollLeft;
      const sheet = getSheet();
      const evalMap = evaluated[sheetIdx] || {};
      const colWidths = sheet.colWidths || {};
      const b = getSelectionBounds();

      const table = document.createElement('table');
      table.className = 'excel-table';

      // Cabeçalho das colunas
      const thead = document.createElement('thead');
      const headRow = document.createElement('tr');
      const corner = document.createElement('th');
      corner.className = 'excel-corner-th';
      headRow.appendChild(corner);

      for (let c = 0; c < numCols; c++) {
        const colLetter = Engine.colIndexToLetter(c);
        const th = document.createElement('th');
        th.className = 'excel-col-th' + (c >= b.minCol && c <= b.maxCol ? ' header-active' : '');
        const w = colWidths[colLetter] || 92;
        th.style.width = w + 'px';
        th.style.minWidth = w + 'px';
        th.textContent = colLetter;

        const resizer = document.createElement('div');
        resizer.className = 'excel-col-resizer';
        resizer.addEventListener('mousedown', function (e) {
          e.stopPropagation();
          const startX = e.clientX;
          const startW = th.offsetWidth;
          function onMove(ev) {
            const nextW = Math.max(40, startW + (ev.clientX - startX));
            sheet.colWidths = sheet.colWidths || {};
            sheet.colWidths[colLetter] = nextW;
            th.style.width = nextW + 'px';
            th.style.minWidth = nextW + 'px';
          }
          function onUp() {
            window.removeEventListener('mousemove', onMove);
            window.removeEventListener('mouseup', onUp);
          }
          window.addEventListener('mousemove', onMove);
          window.addEventListener('mouseup', onUp);
        });
        th.appendChild(resizer);
        headRow.appendChild(th);
      }
      thead.appendChild(headRow);
      table.appendChild(thead);

      // Corpo das células
      const tbody = document.createElement('tbody');
      for (let r = 1; r <= numRows; r++) {
        const tr = document.createElement('tr');
        const rowTh = document.createElement('th');
        rowTh.className = 'excel-row-th' + (r >= b.minRow && r <= b.maxRow ? ' header-active' : '');
        rowTh.textContent = String(r);
        tr.appendChild(rowTh);

        for (let c = 0; c < numCols; c++) {
          const td = document.createElement('td');
          const id = cellId(r, c);
          const cell = sheet.cells[id];
          const style = (cell && cell.s) || {};
          const isAct = activeCell.row === r && activeCell.col === c;
          const inSel = r >= b.minRow && r <= b.maxRow && c >= b.minCol && c <= b.maxCol;

          td.className = 'excel-cell' + (inSel && !isAct ? ' in-selection' : '') + (isAct ? ' active-cell' : '');
          td.dataset.row = String(r);
          td.dataset.col = String(c);

          if (style.bg) td.style.backgroundColor = style.bg;
          if (style.color) td.style.color = style.color;
          if (style.bold) td.style.fontWeight = 'bold';
          if (style.italic) td.style.fontStyle = 'italic';

          const val = Object.prototype.hasOwnProperty.call(evalMap, id) ? evalMap[id] : '';
          if (style.align) {
            td.style.textAlign = style.align;
          } else if (typeof val === 'number') {
            td.style.textAlign = 'right';
          }

          if (Engine.isFormulaError(val)) {
            td.classList.add('cell-error');
          }

          if (editingCell && editingCell.row === r && editingCell.col === c) {
            const input = document.createElement('input');
            input.type = 'text';
            input.className = 'excel-cell-editor';
            input.value = editingCell.value;
            input.addEventListener('input', function () {
              editingCell.value = input.value;
              formulaInput.value = input.value;
            });
            input.addEventListener('keydown', function (e) {
              if (e.key === 'Enter') {
                e.preventDefault();
                commitEdit(input.value);
                moveActive(1, 0);
              } else if (e.key === 'Tab') {
                e.preventDefault();
                commitEdit(input.value);
                moveActive(0, e.shiftKey ? -1 : 1);
              } else if (e.key === 'Escape') {
                e.preventDefault();
                cancelEdit();
              }
            });
            td.appendChild(input);
          } else {
            td.textContent = Engine.formatCellValue(val, style);
          }

          td.addEventListener('mousedown', function (e) {
            if (e.button !== 0) return;
            // Inserção inteligente de referência de célula ao clicar enquanto digita fórmula
            if (editingCell && canInsertFormulaRef(editingCell.value)) {
              e.preventDefault();
              editingCell.value += id;
              formulaInput.value = editingCell.value;
              const ed = gridWrap.querySelector('.excel-cell-editor');
              if (ed) {
                ed.value = editingCell.value;
                ed.focus();
              }
              return;
            }
            if (document.activeElement === formulaInput && canInsertFormulaRef(formulaInput.value)) {
              e.preventDefault();
              formulaInput.value += id;
              formulaInput.focus();
              return;
            }
            if (editingCell && (editingCell.row !== r || editingCell.col !== c)) {
              commitEdit(editingCell.value);
            }
            if (e.shiftKey) {
              selEnd = { row: r, col: c };
            } else {
              activeCell = { row: r, col: c };
              selAnchor = { row: r, col: c };
              selEnd = { row: r, col: c };
              isDraggingSel = true;
            }
            renderGrid();
            updateBars();
          });

          td.addEventListener('mouseenter', function () {
            if (isDraggingSel) {
              selEnd = { row: r, col: c };
              renderGrid();
              updateBars();
            }
          });

          td.addEventListener('dblclick', function () {
            startEdit(r, c);
          });

          tr.appendChild(td);
        }
        tbody.appendChild(tr);
      }

      table.appendChild(tbody);
      gridWrap.innerHTML = '';
      gridWrap.appendChild(table);
      gridWrap.scrollTop = scrollTop;
      gridWrap.scrollLeft = scrollLeft;
    }

    function onGlobalMouseUp() {
      isDraggingSel = false;
    }
    window.addEventListener('mouseup', onGlobalMouseUp);

    function moveActive(dRow, dCol, extend) {
      const nextR = Math.max(1, Math.min(numRows, activeCell.row + dRow));
      const nextC = Math.max(0, Math.min(numCols - 1, activeCell.col + dCol));
      activeCell = { row: nextR, col: nextC };
      if (extend) {
        selEnd = { row: nextR, col: nextC };
      } else {
        selAnchor = { row: nextR, col: nextC };
        selEnd = { row: nextR, col: nextC };
      }
      renderGrid();
      updateBars();
    }

    function renderSheetTabs() {
      sheetbar.innerHTML = '';
      workbook.sheets.forEach(function (sh, idx) {
        const tab = document.createElement('button');
        tab.type = 'button';
        tab.className = 'excel-sheet-tab' + (idx === sheetIdx ? ' active' : '');
        tab.textContent = sh.name;
        tab.title = 'Clique duplo para renomear a aba';
        tab.addEventListener('click', function () {
          if (editingCell) commitEdit(editingCell.value);
          sheetIdx = idx;
          workbook.activeSheet = idx;
          activeCell = { row: 1, col: 0 };
          selAnchor = { row: 1, col: 0 };
          selEnd = { row: 1, col: 0 };
          recalculateAndRender();
          if (global.RetroOS.Telemetry) {
            const label = currentPath ? VFS.getBaseName(currentPath) : 'Pasta1.xls';
            global.RetroOS.Telemetry.send('excel_sheet', `Mudou para a aba "${sh.name}" em ${label}`, {
              category: 'excel',
              currentLocation: `${currentPath || label} [${sh.name}]`
            });
          }
        });
        tab.addEventListener('dblclick', async function () {
          const newName = await WM.prompt('Renomear Planilha', 'Novo nome da aba:', sh.name);
          if (newName && newName.trim()) {
            pushUndo();
            sh.name = newName.trim();
            isDirty = true;
            recalculateAndRender();
          }
        });
        sheetbar.appendChild(tab);
      });

      const addBtn = document.createElement('button');
      addBtn.type = 'button';
      addBtn.className = 'win-btn excel-sheet-add';
      addBtn.textContent = '+';
      addBtn.title = 'Adicionar nova planilha';
      addBtn.addEventListener('click', function () {
        runCmd('addSheet');
      });
      sheetbar.appendChild(addBtn);
    }

    async function saveWorkbook(forceSaveAs) {
      if (editingCell) commitEdit(editingCell.value);
      workbook.activeSheet = sheetIdx;
      if (!currentPath || forceSaveAs) {
        const chosen = await WM.vfsFileDialog({
          mode: 'save',
          title: 'Salvar Planilha do Microsoft Excel',
          ext: 'xls',
          startDir: currentPath ? VFS.getParentPath(currentPath) : 'C:\\Documentos',
          defaultName: currentPath ? VFS.getBaseName(currentPath) : 'Planilha1.xls'
        });
        if (!chosen) return;
        const existing = VFS.getNode(chosen);
        if (existing) {
          VFS.updateFile(chosen, workbook);
        } else {
          VFS.createFile(VFS.getParentPath(chosen), VFS.getBaseName(chosen), 'xls', workbook);
        }
        currentPath = chosen;
      } else {
        VFS.updateFile(currentPath, workbook);
      }
      isDirty = false;
      recalculateAndRender();
      if (global.RetroOS.Telemetry) {
        global.RetroOS.Telemetry.send('save_excel', `Salvou planilha: ${currentPath}`, {
          category: 'excel',
          currentLocation: currentPath
        });
      }
    }

    async function runCmd(cmd) {
      closeMenusAndPalettes();
      const sheet = getSheet();

      if (cmd === 'new') {
        currentPath = null;
        workbook = Engine.createEmptyWorkbook('Plan1');
        sheetIdx = 0;
        activeCell = { row: 1, col: 0 };
        selAnchor = { row: 1, col: 0 };
        selEnd = { row: 1, col: 0 };
        editingCell = null;
        isDirty = false;
        undoStack = [];
        redoStack = [];
        recalculateAndRender();
      } else if (cmd === 'open') {
        const chosen = await WM.vfsFileDialog({
          mode: 'open',
          title: 'Abrir Planilha Excel (.xls)',
          ext: 'xls',
          startDir: 'C:\\Documentos'
        });
        if (chosen) loadWorkbookFromPath(chosen);
      } else if (cmd === 'save') {
        await saveWorkbook(false);
      } else if (cmd === 'saveAs') {
        await saveWorkbook(true);
      } else if (cmd === 'exportCsv') {
        const csv = Engine.exportSheetToCSV(sheet, evaluated[sheetIdx] || {});
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = (sheet.name || 'planilha') + '.csv';
        a.click();
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      } else if (cmd === 'close') {
        WM.closeWindow(win.id);
      } else if (cmd === 'undo' && undoStack.length > 0) {
        redoStack.push(deepClone(workbook));
        workbook = undoStack.pop();
        isDirty = true;
        recalculateAndRender();
      } else if (cmd === 'redo' && redoStack.length > 0) {
        undoStack.push(deepClone(workbook));
        workbook = redoStack.pop();
        isDirty = true;
        recalculateAndRender();
      } else if (cmd === 'copy' || cmd === 'cut') {
        const b = getSelectionBounds();
        const rows = [];
        for (let r = b.minRow; r <= b.maxRow; r++) {
          const rowArr = [];
          for (let c = b.minCol; c <= b.maxCol; c++) {
            const cell = sheet.cells[cellId(r, c)];
            rowArr.push(cell ? deepClone(cell) : null);
          }
          rows.push(rowArr);
        }
        clipboardData = rows;
        if (cmd === 'cut') runCmd('clear');
      } else if (cmd === 'paste' && clipboardData) {
        pushUndo();
        for (let r = 0; r < clipboardData.length; r++) {
          for (let c = 0; c < clipboardData[r].length; c++) {
            const id = cellId(activeCell.row + r, activeCell.col + c);
            if (clipboardData[r][c]) sheet.cells[id] = deepClone(clipboardData[r][c]);
            else delete sheet.cells[id];
          }
        }
        isDirty = true;
        recalculateAndRender();
      } else if (cmd === 'clear') {
        pushUndo();
        const b = getSelectionBounds();
        for (let r = b.minRow; r <= b.maxRow; r++) {
          for (let c = b.minCol; c <= b.maxCol; c++) {
            delete sheet.cells[cellId(r, c)];
          }
        }
        isDirty = true;
        recalculateAndRender();
      } else if (cmd === 'addRows') {
        numRows += 10;
        renderGrid();
      } else if (cmd === 'addCols') {
        numCols += 5;
        renderGrid();
      } else if (cmd === 'addSheet') {
        pushUndo();
        const nextNum = workbook.sheets.length + 1;
        workbook.sheets.push({ name: 'Plan' + nextNum, colWidths: {}, cells: {} });
        sheetIdx = workbook.sheets.length - 1;
        isDirty = true;
        recalculateAndRender();
      } else if (cmd === 'bold') {
        const cur = sheet.cells[cellId(activeCell.row, activeCell.col)];
        const next = !(cur && cur.s && cur.s.bold);
        applyStyleToSelection(function (s) { s.bold = next; });
      } else if (cmd === 'italic') {
        const cur = sheet.cells[cellId(activeCell.row, activeCell.col)];
        const next = !(cur && cur.s && cur.s.italic);
        applyStyleToSelection(function (s) { s.italic = next; });
      } else if (cmd === 'alignLeft') {
        applyStyleToSelection(function (s) { s.align = 'left'; });
      } else if (cmd === 'alignCenter') {
        applyStyleToSelection(function (s) { s.align = 'center'; });
      } else if (cmd === 'alignRight') {
        applyStyleToSelection(function (s) { s.align = 'right'; });
      } else if (cmd === 'fmtGeneral') {
        applyStyleToSelection(function (s) { s.fmt = 'general'; });
      } else if (cmd === 'fmtCurrency') {
        applyStyleToSelection(function (s) { s.fmt = 'currency'; });
      } else if (cmd === 'fmtPercent') {
        applyStyleToSelection(function (s) { s.fmt = 'percent'; });
      } else if (cmd === 'fmtNumber') {
        applyStyleToSelection(function (s) { s.fmt = 'number'; });
      } else if (cmd === 'decMore') {
        applyStyleToSelection(function (s) {
          if (!s.fmt || s.fmt === 'general') s.fmt = 'number';
          s.decimals = Math.min(6, (typeof s.decimals === 'number' ? s.decimals : 2) + 1);
        });
      } else if (cmd === 'decLess') {
        applyStyleToSelection(function (s) {
          if (!s.fmt || s.fmt === 'general') s.fmt = 'number';
          s.decimals = Math.max(0, (typeof s.decimals === 'number' ? s.decimals : 2) - 1);
        });
      } else if (cmd === 'autoSum') {
        // Detecta células numéricas logo acima da célula ativa
        const evalMap = evaluated[sheetIdx] || {};
        let startR = activeCell.row - 1;
        while (startR >= 1 && typeof evalMap[cellId(startR, activeCell.col)] === 'number') {
          startR--;
        }
        startR++;
        const colL = Engine.colIndexToLetter(activeCell.col);
        const formula = startR <= activeCell.row - 1
          ? `=SOMA(${colL}${startR}:${colL}${activeCell.row - 1})`
          : '=SOMA()';
        setCellRawValue(activeCell.row, activeCell.col, formula, true);
        recalculateAndRender();
      } else if (cmd === 'formulaHelp') {
        WM.alert(
          'Guia de Fórmulas — Microsoft Excel 98',
          `Comece qualquer fórmula com "=" (aceita ";" ou "," entre argumentos):\n\n` +
          `• =SOMA(E2:E8) ou =SUM(E2:E8)\n` +
          `• =MEDIA(C2:C7) ou =AVERAGE(C2:C7)\n` +
          `• =MIN(C2:C7) / =MAX(C2:C7)\n` +
          `• =SE(E2>10000; "AUDITORIA"; "OK")\n` +
          `• =CONT.SE(F2:F8; "AUDITORIA") / =SOMASE(...)\n` +
          `• =CONT.NUM(...) / =CONT.VALORES(...)\n` +
          `• =ARRED(MEDIA(C2:C7); 1) / =ABS(...) / =RAIZ(...)\n` +
          `• =PROCV("Item1"; A2:E7; 4)\n` +
          `• Referência entre abas: =Plan1!E9\n` +
          `• Referência absoluta: =C2/$C$7`
        );
      }
    }

    // Eventos da barra de menu e toolbar
    menubar.addEventListener('click', function (e) {
      const trigger = e.target.closest('.app-menu-trigger');
      if (trigger) {
        const item = trigger.parentElement;
        const wasOpen = item.classList.contains('open');
        closeMenusAndPalettes();
        if (!wasOpen) {
          refreshPcWorkbooksMenu();
          item.classList.add('open');
        }
        return;
      }
      const btn = e.target.closest('[data-cmd]');
      if (btn) runCmd(btn.dataset.cmd);
    });

    toolbar.addEventListener('click', function (e) {
      const palBtn = e.target.closest('[data-palette]');
      if (palBtn) {
        const type = palBtn.dataset.palette;
        const menu = toolbar.querySelector(`[data-palette-menu="${type}"]`);
        const wasHidden = menu.classList.contains('hidden');
        closeMenusAndPalettes();
        if (wasHidden) menu.classList.remove('hidden');
        return;
      }
      const btn = e.target.closest('[data-cmd]');
      if (btn) runCmd(btn.dataset.cmd);
    });

    win.bodyEl.querySelector('.excel-fx-btn').addEventListener('click', function () {
      runCmd('formulaHelp');
    });

    win.bodyEl.addEventListener('mousedown', function (e) {
      if (!e.target.closest('[data-menubar]') && !e.target.closest('.excel-color-picker')) {
        closeMenusAndPalettes();
      }
    });

    // Caixa de Nome: pular para célula
    nameBox.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        const parsed = Engine.parseCellRef(nameBox.value.trim());
        if (parsed) {
          activeCell = { row: parsed.row, col: parsed.col };
          selAnchor = { row: parsed.row, col: parsed.col };
          selEnd = { row: parsed.row, col: parsed.col };
          numRows = Math.max(numRows, parsed.row + 5);
          numCols = Math.max(numCols, parsed.col + 4);
          renderGrid();
          updateBars();
        }
        win.el.focus();
      }
    });

    // Barra de fórmulas
    formulaInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        setCellRawValue(activeCell.row, activeCell.col, formulaInput.value, true);
        recalculateAndRender();
        moveActive(1, 0);
        win.el.focus();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        updateBars();
        win.el.focus();
      }
    });

    // Navegação por teclado na grade
    win.el.tabIndex = -1;
    win.el.addEventListener('keydown', function (e) {
      if (e.target === formulaInput || e.target === nameBox) return;
      if (editingCell) return;

      const ctrl = e.ctrlKey || e.metaKey;
      if (ctrl && e.key.toLowerCase() === 's') { e.preventDefault(); runCmd('save'); return; }
      if (ctrl && e.key.toLowerCase() === 'z') { e.preventDefault(); runCmd('undo'); return; }
      if (ctrl && e.key.toLowerCase() === 'y') { e.preventDefault(); runCmd('redo'); return; }
      if (ctrl && e.key.toLowerCase() === 'c') { e.preventDefault(); runCmd('copy'); return; }
      if (ctrl && e.key.toLowerCase() === 'x') { e.preventDefault(); runCmd('cut'); return; }
      if (ctrl && e.key.toLowerCase() === 'v') { e.preventDefault(); runCmd('paste'); return; }
      if (ctrl && e.key.toLowerCase() === 'b') { e.preventDefault(); runCmd('bold'); return; }
      if (ctrl && e.key.toLowerCase() === 'i') { e.preventDefault(); runCmd('italic'); return; }

      if (e.key === 'ArrowUp') { e.preventDefault(); moveActive(-1, 0, e.shiftKey); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); moveActive(1, 0, e.shiftKey); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); moveActive(0, -1, e.shiftKey); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); moveActive(0, 1, e.shiftKey); }
      else if (e.key === 'Tab') { e.preventDefault(); moveActive(0, e.shiftKey ? -1 : 1, false); }
      else if (e.key === 'Enter') { e.preventDefault(); moveActive(1, 0, false); }
      else if (e.key === 'F2') { e.preventDefault(); startEdit(activeCell.row, activeCell.col); }
      else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); runCmd('clear'); }
      else if (e.key.length === 1 && !ctrl && !e.altKey) {
        e.preventDefault();
        startEdit(activeCell.row, activeCell.col, e.key);
      }
    });

    win.onClose = function () {
      window.removeEventListener('mouseup', onGlobalMouseUp);
    };

    recalculateAndRender();
    win.el.focus();
    if (global.RetroOS.Telemetry) {
      global.RetroOS.Telemetry.send('open_excel', currentPath ? `Abriu planilha: ${currentPath}` : 'Abriu nova planilha em branco no Excel.', {
        category: 'excel',
        activeWindow: getTitle(),
        currentLocation: currentPath || 'Excel (nova planilha)'
      });
    }
    return win;
  }

  global.RetroOS.ExcelApp = { open: open };
})(window);
