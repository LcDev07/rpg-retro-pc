/* ==========================================================================
   RPG OS 98 — SIVORC (Sistema Integrado de Registro Civil & Óbitos / IML-TJ)
   Consulta de cidadãos (CPF, família, endereço, óbito/jazigo) sincronizada
   com o Painel do Mestre.
   ========================================================================== */

(function (global) {
  'use strict';

  global.RetroOS = global.RetroOS || {};

  function sanitizeFilename(name) {
    return String(name || 'Pessoa')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^A-Za-z0-9_-]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 40) || 'Pessoa';
  }

  function open() {
    const DB = global.RetroOS.CitizensDB;
    const VFS = global.RetroOS.VFS;
    const WM = global.RetroOS.WM;
    const Icons = global.RetroOS.Icons;
    const esc = global.RetroOS.Utils.escapeHtml;
    const cfg = global.RetroOS.OS_CONFIG;

    let query = '';
    let statusFilter = 'all';
    let selectedId = null;

    const win = WM.open({
      appType: 'registry',
      title: 'SIVORC — Registro Civil e Verificação de Óbitos (IML / Justiça)',
      icon: Icons.registry,
      width: 880,
      height: 560
    });

    win.bodyEl.innerHTML = `
      <div class="sivorc-banner">
        <div class="sivorc-banner-left">
          <span class="sivorc-banner-icon">${Icons.registry}</span>
          <div>
            <div class="sivorc-banner-title">SIVORC — SISTEMA DE REGISTRO CIVIL E VERIFICAÇÃO DE ÓBITOS</div>
            <div class="sivorc-banner-sub">SECRETARIA DA JUSTIÇA • INSTITUTO MÉDICO LEGAL (IML) • ACESSO RESTRITO</div>
          </div>
        </div>
        <div class="sivorc-banner-badge">
          <div>CREDENCIAL ATIVA</div>
          <strong>${esc(cfg.userName)}</strong>
        </div>
      </div>

      <div class="sivorc-searchbar">
        <input
          type="text"
          class="win-input sivorc-search-input"
          data-search-input
          placeholder="Pesquisar por Nome, CPF, RG, Família, Endereço ou Cemitério..."
        />
        <select class="win-input sivorc-status-select" data-status-select aria-label="Filtrar situação">
          <option value="all">Todos os registros</option>
          <option value="Falecido">Apenas Óbitos (IML / SVO)</option>
          <option value="Vivo">Apenas Vivos</option>
          <option value="Desaparecido">Desaparecidos</option>
        </select>
        <button type="button" class="win-btn win-btn-primary" data-search-btn>Consultar</button>
        <button type="button" class="win-btn" data-clear-btn>Limpar</button>
      </div>

      <div class="sivorc-split">
        <div class="sivorc-list win-sunken" data-results-list></div>
        <div class="sivorc-dossier win-sunken" data-dossier-pane></div>
      </div>

      <div class="app-statusbar">
        <span class="status-pane status-pane-grow" data-status-left>Pronto para consulta.</span>
        <span class="status-pane" data-status-right>Base SIVORC: 0 registro(s)</span>
      </div>
    `;

    const searchInput = win.bodyEl.querySelector('[data-search-input]');
    const statusSelect = win.bodyEl.querySelector('[data-status-select]');
    const searchBtn = win.bodyEl.querySelector('[data-search-btn]');
    const clearBtn = win.bodyEl.querySelector('[data-clear-btn]');
    const listEl = win.bodyEl.querySelector('[data-results-list]');
    const dossierEl = win.bodyEl.querySelector('[data-dossier-pane]');
    const statusLeft = win.bodyEl.querySelector('[data-status-left]');
    const statusRight = win.bodyEl.querySelector('[data-status-right]');

    function statusClass(statusVida) {
      if (statusVida === 'Falecido') return 'obito';
      if (statusVida === 'Desaparecido') return 'desap';
      return 'vivo';
    }

    function statusShortLabel(statusVida) {
      if (statusVida === 'Falecido') return 'ÓBITO';
      if (statusVida === 'Desaparecido') return 'DESAP.';
      return 'VIVO';
    }

    function renderDossier(person) {
      if (!person) {
        const total = DB.getAll().length;
        dossierEl.innerHTML = `
          <div class="sivorc-empty-dossier">
            <div style="width:42px;height:42px;margin:0 auto 10px;opacity:0.75;">${Icons.registry}</div>
            <strong>${total === 0 ? 'Base de dados vazia no momento' : 'Selecione um registro à esquerda'}</strong>
            <p>${total === 0
              ? 'Nenhuma ficha cadastrada na base sincronizada. Assim que a Mestra cadastrar pessoas no Painel do Mestre, elas aparecerão aqui automaticamente.'
              : 'Clique em qualquer cidadão na lista ao lado para visualizar CPF, vínculos familiares, residência e registro funerário/IML.'
            }</p>
          </div>
        `;
        return;
      }

      const cls = statusClass(person.statusVida);
      const stampText = person.statusVida === 'Falecido'
        ? 'REGISTRO DE ÓBITO CONFIRMADO (SVO / IML)'
        : (person.statusVida === 'Desaparecido'
          ? 'CONSTA COMO DESAPARECIDO'
          : 'CADASTRO CIVIL ATIVO');

      dossierEl.innerHTML = `
        <div class="sivorc-dossier-card">
          <div class="sivorc-dossier-head">
            <div>
              <div class="sivorc-dossier-name">${esc(person.nome || 'Sem nome')}</div>
              <div class="sivorc-dossier-ids">
                <span><strong>CPF:</strong> ${esc(person.cpf || 'Não informado')}</span>
                <span><strong>RG:</strong> ${esc(person.rg || 'Não informado')}</span>
              </div>
            </div>
            <div class="sivorc-stamp sivorc-stamp-${cls}">${stampText}</div>
          </div>

          <div class="sivorc-dossier-actions">
            <button type="button" class="win-btn" data-export-txt>Salvar Ficha no PC (.txt)</button>
            <button type="button" class="win-btn" data-copy-txt>Copiar Ficha</button>
          </div>

          <fieldset class="sivorc-section">
            <legend>1. Dados Civis e Residência</legend>
            <div class="sivorc-grid">
              <div><span class="sivorc-lbl">Nascimento / Idade:</span> ${esc(person.nascimento || '—')}</div>
              <div><span class="sivorc-lbl">Estado Civil:</span> ${esc(person.estadoCivil || '—')}</div>
              <div><span class="sivorc-lbl">Profissão:</span> ${esc(person.profissao || '—')}</div>
              <div><span class="sivorc-lbl">Telefone:</span> ${esc(person.telefone || '—')}</div>
              <div class="sivorc-span-2"><span class="sivorc-lbl">Residência Completa:</span> ${esc(person.endereco || '—')}</div>
            </div>
          </fieldset>

          <fieldset class="sivorc-section">
            <legend>2. Vínculos Familiares e Patrimônio</legend>
            <div class="sivorc-grid">
              <div class="sivorc-span-2"><span class="sivorc-lbl">Filiação (Pais):</span> ${esc(person.filiacao || '—')}</div>
              <div class="sivorc-span-2"><span class="sivorc-lbl">Cônjuge:</span> ${esc(person.conjuge || '—')}</div>
              <div class="sivorc-span-2"><span class="sivorc-lbl">Familiares / Parentes Próximos:</span> ${esc(person.familiares || '—')}</div>
              <div class="sivorc-span-2"><span class="sivorc-lbl">Patrimônio / Bens / Inventário:</span> ${esc(person.patrimonio || '—')}</div>
            </div>
          </fieldset>

          <fieldset class="sivorc-section ${person.statusVida === 'Falecido' ? 'sivorc-section-obito' : ''}">
            <legend>3. Registro Funerário / Laudo SVO-IML e Jazigo</legend>
            <div class="sivorc-grid">
              <div><span class="sivorc-lbl">Situação:</span> <strong>${esc(person.statusVida || 'Vivo')}</strong></div>
              <div><span class="sivorc-lbl">Data do Óbito:</span> ${esc(person.dataObito || '—')}</div>
              <div class="sivorc-span-2"><span class="sivorc-lbl">Causa / Laudo IML:</span> ${esc(person.causaObito || '—')}</div>
              <div><span class="sivorc-lbl">Cemitério / Necrotério:</span> ${esc(person.cemiterio || '—')}</div>
              <div><span class="sivorc-lbl">Quadra / Jazigo / Caixão:</span> ${esc(person.jazigo || '—')}</div>
            </div>
          </fieldset>

          <fieldset class="sivorc-section">
            <legend>4. Histórico Judicial e Observações</legend>
            <div class="sivorc-grid">
              <div class="sivorc-span-2"><span class="sivorc-lbl">Processos / Ocorrências:</span> ${esc(person.ocorrencias || 'Nada consta')}</div>
              <div class="sivorc-span-2"><span class="sivorc-lbl">Observações:</span> ${esc(person.observacoes || '—')}</div>
            </div>
          </fieldset>
        </div>
      `;

      dossierEl.querySelector('[data-export-txt]').addEventListener('click', async function () {
        const defaultFile = `Ficha_${sanitizeFilename(person.nome)}.txt`;
        const chosen = await WM.vfsFileDialog({
          mode: 'save',
          title: 'Salvar Ficha do SIVORC no PC',
          ext: 'txt',
          startDir: 'C:\\Documentos',
          defaultName: defaultFile
        });
        if (!chosen) return;
        const txtContent = DB.formatDossierTxt(person);
        const existing = VFS.getNode(chosen);
        if (existing) {
          VFS.updateFile(chosen, txtContent);
        } else {
          VFS.createFile(VFS.getParentPath(chosen), VFS.getBaseName(chosen), 'txt', txtContent);
        }
        statusLeft.textContent = `Ficha salva em ${chosen}`;
        if (global.RetroOS.Telemetry) {
          global.RetroOS.Telemetry.send('registry_export', `SIVORC: Salvou ficha de "${person.nome}" em ${chosen}`, {
            category: 'registry',
            currentLocation: chosen
          });
        }
      });

      dossierEl.querySelector('[data-copy-txt]').addEventListener('click', async function () {
        const txtContent = DB.formatDossierTxt(person);
        try {
          await navigator.clipboard.writeText(txtContent);
          statusLeft.textContent = `Ficha de ${person.nome} copiada para a área de transferência.`;
        } catch (_) {
          WM.alert('Copiar Ficha', 'Não foi possível copiar automaticamente. Use "Salvar Ficha no PC (.txt)".');
        }
      });
    }

    function renderAll() {
      const total = DB.getAll().length;
      const results = DB.search(query, statusFilter);
      statusRight.textContent = `Base SIVORC: ${total} registro(s)`;
      statusLeft.textContent = query || statusFilter !== 'all'
        ? `${results.length} resultado(s) encontrado(s) para a consulta.`
        : `${results.length} registro(s) disponível(is).`;

      listEl.innerHTML = '';
      if (results.length === 0) {
        listEl.innerHTML = `<div class="sivorc-list-empty">${total === 0 ? 'Nenhum cidadão cadastrado ainda.' : 'Nenhum registro corresponde à busca.'}</div>`;
        selectedId = null;
        renderDossier(null);
        return;
      }

      if (selectedId && !results.some(function (r) { return r.id === selectedId; })) {
        selectedId = null;
      }

      results.forEach(function (person) {
        const row = document.createElement('div');
        const cls = statusClass(person.statusVida);
        row.className = 'sivorc-item' + (selectedId === person.id ? ' selected' : '');
        row.innerHTML = `
          <div class="sivorc-item-top">
            <span class="sivorc-item-name">${esc(person.nome || 'Sem nome')}</span>
            <span class="sivorc-badge sivorc-badge-${cls}">${statusShortLabel(person.statusVida)}</span>
          </div>
          <div class="sivorc-item-sub">CPF: ${esc(person.cpf || '—')}${person.cemiterio ? ' • ' + esc(person.cemiterio) : ''}</div>
        `;
        row.addEventListener('click', function () {
          selectedId = person.id;
          renderAll();
          if (global.RetroOS.Telemetry) {
            const extra = person.statusVida === 'Falecido' && person.cemiterio
              ? ` (${person.statusVida} — ${person.cemiterio}${person.jazigo ? ' / ' + person.jazigo : ''})`
              : ` (${person.statusVida || 'Vivo'})`;
            global.RetroOS.Telemetry.send('registry_view', `SIVORC: Abriu ficha de "${person.nome}"${extra}`, {
              category: 'registry',
              activeWindow: `SIVORC - ${person.nome}`,
              currentLocation: `SIVORC: ${person.nome}`
            });
          }
        });
        listEl.appendChild(row);
      });

      const currentPerson = selectedId ? results.find(function (r) { return r.id === selectedId; }) : null;
      renderDossier(currentPerson);
    }

    function runSearch(emitTelemetry) {
      query = searchInput.value.trim();
      statusFilter = statusSelect.value;
      renderAll();
      if (emitTelemetry && global.RetroOS.Telemetry && (query || statusFilter !== 'all')) {
        const filterLabel = statusFilter === 'all' ? 'Todos' : statusFilter;
        global.RetroOS.Telemetry.send('registry_search', `SIVORC: Pesquisou "${query || '*'}" (filtro: ${filterLabel})`, {
          category: 'registry',
          currentLocation: `SIVORC (busca: ${query || filterLabel})`
        });
      }
    }

    searchBtn.addEventListener('click', function () { runSearch(true); });
    searchInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') runSearch(true);
    });
    statusSelect.addEventListener('change', function () { runSearch(true); });
    clearBtn.addEventListener('click', function () {
      searchInput.value = '';
      statusSelect.value = 'all';
      query = '';
      statusFilter = 'all';
      selectedId = null;
      renderAll();
    });

    const unsub = DB.onChange(function () {
      renderAll();
    });
    win.onClose = unsub;

    if (global.RetroOS.Telemetry) {
      global.RetroOS.Telemetry.requestCitizensSync();
      global.RetroOS.Telemetry.send('registry_open', 'Abriu o sistema SIVORC (Registro Civil & Óbitos / IML).', {
        category: 'registry',
        activeWindow: 'SIVORC (IML / Registro Civil)',
        currentLocation: 'SIVORC — Consulta Cadastral'
      });
    }

    renderAll();
    searchInput.focus();
    return win;
  }

  global.RetroOS.RegistryApp = { open: open };
})(window);
