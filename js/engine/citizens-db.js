/* ==========================================================================
   RPG OS 98 — Banco de Dados de Pessoas (SIVORC — Registro Civil & SVO/IML)
   Começa vazio e é sincronizado ao vivo pelo Painel do Mestre (mestre.html).
   ========================================================================== */

(function (global) {
  'use strict';

  const SESSION_KEY = 'rpg_synced_citizens_v3';
  const LOCAL_GM_KEY = 'rpg_gm_citizens_v3';
  const CLEARED_KEY = 'rpg_gm_facade_cleared_v3';

  function getDefaultCitizens() {
    if (global.RetroOS && Array.isArray(global.RetroOS.DEFAULT_CITIZENS)) {
      return global.RetroOS.DEFAULT_CITIZENS;
    }
    if (typeof require === 'function') {
      try {
        const mod = require('../data/default-citizens.js');
        if (Array.isArray(mod)) return mod;
      } catch (_) {}
    }
    return [];
  }

  const listeners = new Set();
  let citizens = [];
  let initialized = false;

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function stripAccents(str) {
    return String(str || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  function formatCpf(raw) {
    const d = String(raw || '').replace(/\D/g, '').slice(0, 11);
    if (d.length <= 3) return d;
    if (d.length <= 6) return d.slice(0, 3) + '.' + d.slice(3);
    if (d.length <= 9) return d.slice(0, 3) + '.' + d.slice(3, 6) + '.' + d.slice(6);
    return d.slice(0, 3) + '.' + d.slice(3, 6) + '.' + d.slice(6, 9) + '-' + d.slice(9);
  }

  function normalizeRecord(item) {
    if (!item || typeof item !== 'object') return null;
    const statusRaw = String(item.statusVida || 'Vivo');
    const validStatus = ['Vivo', 'Falecido', 'Desaparecido'].includes(statusRaw) ? statusRaw : 'Vivo';
    return {
      id: String(item.id || ('cit-' + Math.random().toString(36).slice(2, 9))),
      isFacade: Boolean(item.isFacade),
      nome: String(item.nome || '').trim(),
      cpf: item.cpf ? formatCpf(item.cpf) : '',
      rg: String(item.rg || '').trim(),
      nascimento: String(item.nascimento || '').trim(),
      estadoCivil: String(item.estadoCivil || '').trim(),
      profissao: String(item.profissao || '').trim(),
      telefone: String(item.telefone || '').trim(),
      endereco: String(item.endereco || '').trim(),
      filiacao: String(item.filiacao || '').trim(),
      conjuge: String(item.conjuge || '').trim(),
      familiares: String(item.familiares || '').trim(),
      patrimonio: String(item.patrimonio || '').trim(),
      statusVida: validStatus,
      dataObito: String(item.dataObito || '').trim(),
      causaObito: String(item.causaObito || '').trim(),
      cemiterio: String(item.cemiterio || '').trim(),
      jazigo: String(item.jazigo || '').trim(),
      ocorrencias: String(item.ocorrencias || '').trim(),
      observacoes: String(item.observacoes || '').trim(),
      updatedAt: item.updatedAt || Date.now()
    };
  }

  function isExplicitlyCleared() {
    try {
      return typeof localStorage !== 'undefined' && localStorage.getItem(CLEARED_KEY) === '1';
    } catch (_) {
      return false;
    }
  }

  function loadInitial() {
    if (initialized) return;
    initialized = true;
    const cleared = isExplicitlyCleared();

    try {
      if (typeof sessionStorage !== 'undefined') {
        const synced = sessionStorage.getItem(SESSION_KEY);
        if (synced) {
          const parsed = JSON.parse(synced);
          if (Array.isArray(parsed) && (parsed.length > 0 || cleared)) {
            citizens = parsed.map(normalizeRecord).filter(Boolean);
            return;
          }
        }
      }
    } catch (_) {}

    try {
      if (typeof localStorage !== 'undefined') {
        const localGm = localStorage.getItem(LOCAL_GM_KEY);
        if (localGm) {
          const parsed = JSON.parse(localGm);
          if (Array.isArray(parsed) && (parsed.length > 0 || cleared)) {
            citizens = parsed.map(normalizeRecord).filter(Boolean);
            return;
          }
        }
      }
    } catch (_) {}

    citizens = cleared ? [] : deepClone(getDefaultCitizens()).map(normalizeRecord).filter(Boolean);
  }

  function emitChange() {
    listeners.forEach(function (cb) {
      try { cb(getAll()); } catch (_) {}
    });
  }

  function getAll() {
    loadInitial();
    return deepClone(citizens);
  }

  function getById(id) {
    loadInitial();
    const found = citizens.find(function (c) { return c.id === id; });
    return found ? deepClone(found) : null;
  }

  function setAllFromSync(list, allowEmpty) {
    initialized = true;
    const normalized = Array.isArray(list) ? list.map(normalizeRecord).filter(Boolean) : [];
    if (normalized.length === 0 && !allowEmpty) {
      citizens = deepClone(getDefaultCitizens()).map(normalizeRecord).filter(Boolean);
    } else {
      citizens = normalized;
    }
    try {
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(citizens));
      }
    } catch (_) {}
    emitChange();
  }

  function search(query, statusFilter) {
    loadInitial();
    const qNorm = stripAccents(String(query || '').trim()).toLowerCase();
    const qDigits = String(query || '').replace(/\D/g, '');
    const stFilter = statusFilter || 'all';

    return citizens.filter(function (c) {
      if (stFilter !== 'all' && c.statusVida !== stFilter) return false;
      if (!qNorm) return true;

      const haystack = stripAccents([
        c.nome,
        c.cpf,
        c.rg,
        c.profissao,
        c.endereco,
        c.filiacao,
        c.conjuge,
        c.familiares,
        c.patrimonio,
        c.cemiterio,
        c.jazigo,
        c.causaObito,
        c.ocorrencias,
        c.observacoes
      ].join(' ')).toLowerCase();

      if (haystack.includes(qNorm)) return true;

      if (qDigits.length >= 2) {
        const cpfDigits = c.cpf.replace(/\D/g, '');
        const rgDigits = c.rg.replace(/\D/g, '');
        if (cpfDigits.includes(qDigits) || rgDigits.includes(qDigits)) return true;
      }

      return false;
    }).sort(function (a, b) {
      return String(a.nome || '').localeCompare(String(b.nome || ''), 'pt-BR');
    }).map(deepClone);
  }

  function formatDossierTxt(p) {
    const line = '============================================================';
    const sub = '------------------------------------------------------------';
    return [
      line,
      'SISTEMA INTEGRADO DE REGISTRO CIVIL E VERIFICAÇÃO DE ÓBITOS',
      'SIVORC / IML — TRIBUNAL DE JUSTIÇA (USO RESTRITO)',
      line,
      `STATUS CADASTRAL: ${(p.statusVida || 'Vivo').toUpperCase()}`,
      `NOME COMPLETO:    ${p.nome || '—'}`,
      `CPF:              ${p.cpf || '—'}`,
      `RG:               ${p.rg || '—'}`,
      '',
      '1. DADOS CIVIS E RESIDÊNCIA',
      sub,
      `Nascimento / Idade: ${p.nascimento || '—'}`,
      `Estado Civil:       ${p.estadoCivil || '—'}`,
      `Profissão:          ${p.profissao || '—'}`,
      `Telefone:           ${p.telefone || '—'}`,
      `Residência:         ${p.endereco || '—'}`,
      '',
      '2. VÍNCULOS FAMILIARES E PATRIMÔNIO',
      sub,
      `Filiação (Pais):    ${p.filiacao || '—'}`,
      `Cônjuge:            ${p.conjuge || '—'}`,
      `Familiares:         ${p.familiares || '—'}`,
      `Patrimônio / Bens:  ${p.patrimonio || '—'}`,
      '',
      '3. REGISTRO FUNERÁRIO / SVO-IML E JAZIGO',
      sub,
      `Situação:           ${p.statusVida || 'Vivo'}`,
      `Data do Óbito:      ${p.dataObito || '—'}`,
      `Causa / Laudo IML:  ${p.causaObito || '—'}`,
      `Cemitério / Local:  ${p.cemiterio || '—'}`,
      `Quadra / Jazigo:    ${p.jazigo || '—'}`,
      '',
      '4. HISTÓRICO JUDICIAL E OBSERVAÇÕES',
      sub,
      `Ocorrências:        ${p.ocorrencias || 'Nada consta'}`,
      `Observações:        ${p.observacoes || '—'}`,
      line,
      'Emitido por: Fred Fraus (Diretor / Perito Administrativo)'
    ].join('\n');
  }

  function onChange(cb) {
    listeners.add(cb);
    return function () { listeners.delete(cb); };
  }

  const CitizensDB = {
    get DEFAULT_CITIZENS() { return getDefaultCitizens(); },
    getAll: getAll,
    getById: getById,
    setAllFromSync: setAllFromSync,
    search: search,
    formatCpf: formatCpf,
    formatDossierTxt: formatDossierTxt,
    onChange: onChange
  };

  if (typeof global !== 'undefined') {
    global.RetroOS = global.RetroOS || {};
    global.RetroOS.CitizensDB = CitizensDB;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = CitizensDB;
  }
})(typeof window !== 'undefined' ? window : globalThis);
