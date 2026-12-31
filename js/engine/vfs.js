/* ==========================================================================
   RPG OS 98 — Sistema de Arquivos Virtual (VFS) com persistência localStorage
   ========================================================================== */

(function (global) {
  'use strict';

  const STORAGE_KEY = 'rpg_retro_pc_vfs_v1';
  const listeners = new Set();
  let rootTree = null;

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function getDefaultTree() {
    if (global.RetroOS && global.RetroOS.DEFAULT_VFS) {
      return deepClone(global.RetroOS.DEFAULT_VFS);
    }
    return { type: 'folder', name: 'C:', modified: '14/10/1999 08:00', children: {} };
  }

  function nowFormatted() {
    const cfg = (global.RetroOS && global.RetroOS.OS_CONFIG) || {};
    const datePart = cfg.rpgDate || '14/10/1999';
    const d = new Date();
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return `${datePart} ${hh}:${mm}`;
  }

  function normalizePath(rawPath) {
    if (!rawPath || typeof rawPath !== 'string') return 'C:';
    let p = rawPath.trim().replace(/\//g, '\\');
    p = p.replace(/\\+/g, '\\');
    if (p.endsWith('\\') && p.length > 2) {
      p = p.slice(0, -1);
    }
    if (!/^c:/i.test(p)) {
      p = 'C:\\' + p.replace(/^\\+/, '');
    } else {
      p = 'C:' + p.slice(2);
    }
    return p;
  }

  function splitPath(rawPath) {
    const norm = normalizePath(rawPath);
    if (norm === 'C:') return [];
    return norm.slice(3).split('\\').filter(Boolean);
  }

  function joinPath(base, name) {
    const norm = normalizePath(base);
    if (!name) return norm;
    return norm === 'C:' ? `C:\\${name}` : `${norm}\\${name}`;
  }

  function getParentPath(rawPath) {
    const parts = splitPath(rawPath);
    if (parts.length === 0) return 'C:';
    parts.pop();
    return parts.length === 0 ? 'C:' : 'C:\\' + parts.join('\\');
  }

  function getBaseName(rawPath) {
    const parts = splitPath(rawPath);
    return parts.length === 0 ? 'C:' : parts[parts.length - 1];
  }

  function load() {
    try {
      if (typeof localStorage !== 'undefined') {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed && parsed.type === 'folder' && parsed.children) {
            rootTree = parsed;
            return;
          }
        }
      }
    } catch (_) {
      // Ignora erro de localStorage restrito em file://
    }
    rootTree = getDefaultTree();
  }

  function persist() {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(rootTree));
      }
    } catch (_) {
      // Ignora erro de armazenamento
    }
    emitChange();
  }

  function emitChange() {
    listeners.forEach(function (cb) {
      try { cb(); } catch (_) {}
    });
  }

  function ensureInit() {
    if (!rootTree) load();
  }

  function getNode(rawPath) {
    ensureInit();
    const parts = splitPath(rawPath);
    let curr = rootTree;
    for (let i = 0; i < parts.length; i++) {
      if (!curr || curr.type !== 'folder' || !curr.children) return null;
      const seg = parts[i];
      if (curr.children[seg]) {
        curr = curr.children[seg];
      } else {
        // Busca case-insensitive fallback
        const key = Object.keys(curr.children).find(function (k) {
          return k.toLowerCase() === seg.toLowerCase();
        });
        if (!key) return null;
        curr = curr.children[key];
      }
    }
    return curr;
  }

  function listDir(rawPath) {
    const dir = getNode(rawPath);
    if (!dir || dir.type !== 'folder' || !dir.children) return [];
    const norm = normalizePath(rawPath);
    return Object.keys(dir.children).map(function (key) {
      const node = dir.children[key];
      return {
        name: key,
        path: joinPath(norm, key),
        node: node
      };
    });
  }

  function validateName(name) {
    if (!name || typeof name !== 'string') return false;
    const trimmed = name.trim();
    if (!trimmed || /[\\/:*?"<>|]/.test(trimmed)) return false;
    return true;
  }

  function createFolder(dirPath, folderName) {
    ensureInit();
    const dir = getNode(dirPath);
    if (!dir || dir.type !== 'folder') return { ok: false, error: 'Pasta de destino inválida.' };
    const clean = (folderName || '').trim();
    if (!validateName(clean)) return { ok: false, error: 'Nome de pasta inválido.' };
    if (dir.children[clean]) return { ok: false, error: 'Já existe um item com esse nome.' };

    dir.children[clean] = {
      type: 'folder',
      name: clean,
      modified: nowFormatted(),
      children: {}
    };
    persist();
    if (global.RetroOS && global.RetroOS.Telemetry) {
      global.RetroOS.Telemetry.send('create_folder', `Criou pasta: ${joinPath(dirPath, clean)}`, { category: 'nav' });
    }
    return { ok: true, path: joinPath(dirPath, clean) };
  }

  function createFile(dirPath, fileName, ext, content) {
    ensureInit();
    const dir = getNode(dirPath);
    if (!dir || dir.type !== 'folder') return { ok: false, error: 'Pasta de destino inválida.' };
    let clean = (fileName || '').trim();
    if (!validateName(clean)) return { ok: false, error: 'Nome de arquivo inválido.' };
    const finalExt = (ext || (clean.includes('.') ? clean.split('.').pop() : 'txt')).toLowerCase();
    if (!clean.toLowerCase().endsWith('.' + finalExt)) {
      clean = clean + '.' + finalExt;
    }

    dir.children[clean] = {
      type: 'file',
      ext: finalExt,
      name: clean,
      modified: nowFormatted(),
      content: content !== undefined ? deepClone(content) : ''
    };
    persist();
    if (global.RetroOS && global.RetroOS.Telemetry) {
      global.RetroOS.Telemetry.send('create_file', `Criou arquivo: ${joinPath(dirPath, clean)}`, { category: 'files' });
    }
    return { ok: true, path: joinPath(dirPath, clean) };
  }

  function updateFile(filePath, content) {
    ensureInit();
    const node = getNode(filePath);
    if (!node || node.type !== 'file') return { ok: false, error: 'Arquivo não encontrado.' };
    node.content = deepClone(content);
    node.modified = nowFormatted();
    persist();
    return { ok: true, path: normalizePath(filePath) };
  }

  function renameNode(rawPath, newName) {
    ensureInit();
    const norm = normalizePath(rawPath);
    if (norm === 'C:') return { ok: false, error: 'Não é possível renomear o disco C:.' };
    const clean = (newName || '').trim();
    if (!validateName(clean)) return { ok: false, error: 'Nome inválido.' };
    const parentPath = getParentPath(norm);
    const oldName = getBaseName(norm);
    const parent = getNode(parentPath);
    if (!parent || !parent.children || !parent.children[oldName]) {
      return { ok: false, error: 'Item não encontrado.' };
    }
    if (oldName === clean) return { ok: true, path: norm };
    if (parent.children[clean]) return { ok: false, error: 'Já existe um item com esse nome.' };

    const item = parent.children[oldName];
    item.name = clean;
    if (item.type === 'file' && clean.includes('.')) {
      item.ext = clean.split('.').pop().toLowerCase();
    }
    item.modified = nowFormatted();
    delete parent.children[oldName];
    parent.children[clean] = item;
    persist();
    if (global.RetroOS && global.RetroOS.Telemetry) {
      global.RetroOS.Telemetry.send('rename', `Renomeou "${oldName}" para "${clean}" em ${parentPath}`, { category: 'files' });
    }
    return { ok: true, path: joinPath(parentPath, clean) };
  }

  function deleteNode(rawPath) {
    ensureInit();
    const norm = normalizePath(rawPath);
    const protectedPaths = ['C:', 'C:\\Area_de_Trabalho', 'C:\\Documentos', 'C:\\Sistema', 'C:\\Lixeira'];
    if (protectedPaths.some(function (p) { return p.toLowerCase() === norm.toLowerCase(); })) {
      return { ok: false, error: 'Pastas principais do sistema não podem ser excluídas.' };
    }

    const parentPath = getParentPath(norm);
    const name = getBaseName(norm);
    const parent = getNode(parentPath);
    if (!parent || !parent.children || !parent.children[name]) {
      return { ok: false, error: 'Item não encontrado.' };
    }

    const item = parent.children[name];
    delete parent.children[name];

    // Se ainda não está na Lixeira, move para a Lixeira
    if (parentPath.toLowerCase() !== 'c:\\lixeira') {
      const trash = getNode('C:\\Lixeira');
      if (trash && trash.type === 'folder') {
        let trashName = name;
        let idx = 1;
        while (trash.children[trashName]) {
          trashName = `${name} (${idx++})`;
        }
        item.originalPath = parentPath;
        item.name = trashName;
        trash.children[trashName] = item;
      }
    }

    const wasInTrash = parentPath.toLowerCase() === 'c:\\lixeira';
    persist();
    if (global.RetroOS && global.RetroOS.Telemetry) {
      global.RetroOS.Telemetry.send(
        'delete',
        wasInTrash ? `Excluiu permanentemente da Lixeira: ${name}` : `Moveu para Lixeira: ${norm}`,
        { category: 'trash' }
      );
    }
    return { ok: true };
  }

  function restoreNode(trashItemName) {
    ensureInit();
    const trash = getNode('C:\\Lixeira');
    if (!trash || !trash.children || !trash.children[trashItemName]) {
      return { ok: false, error: 'Item não encontrado na Lixeira.' };
    }
    const item = trash.children[trashItemName];
    const targetDirPath = item.originalPath || 'C:\\Documentos';
    const targetDir = getNode(targetDirPath) || getNode('C:\\Documentos') || rootTree;

    let finalName = trashItemName;
    let idx = 1;
    while (targetDir.children[finalName]) {
      finalName = `Restaurado_${idx++}_${trashItemName}`;
    }

    delete trash.children[trashItemName];
    delete item.originalPath;
    item.name = finalName;
    targetDir.children[finalName] = item;
    persist();
    if (global.RetroOS && global.RetroOS.Telemetry) {
      global.RetroOS.Telemetry.send('restore', `Restaurou da Lixeira: ${trashItemName} → ${targetDirPath}`, { category: 'trash' });
    }
    return { ok: true, restoredPath: joinPath(targetDirPath, finalName) };
  }

  function findFilesByExt(ext) {
    ensureInit();
    const targetExt = (ext || '').replace(/^\./, '').toLowerCase();
    const results = [];
    function walk(node, currentPath) {
      if (!node) return;
      if (node.type === 'file') {
        if (!targetExt || (node.ext || '').toLowerCase() === targetExt) {
          results.push({ name: node.name, path: currentPath, node: node });
        }
        return;
      }
      if (node.type === 'folder' && node.children) {
        Object.keys(node.children).forEach(function (key) {
          walk(node.children[key], joinPath(currentPath, key));
        });
      }
    }
    walk(rootTree, 'C:');
    return results;
  }

  function searchInDir(dirPath, query) {
    const q = (query || '').trim().toLowerCase();
    const items = listDir(dirPath);
    if (!q) return items;
    return items.filter(function (entry) {
      return entry.name.toLowerCase().includes(q);
    });
  }

  function getFolderTree() {
    ensureInit();
    function build(node, path) {
      const subFolders = [];
      if (node.children) {
        Object.keys(node.children)
          .sort(function (a, b) { return a.localeCompare(b, 'pt-BR'); })
          .forEach(function (key) {
            const child = node.children[key];
            if (child.type === 'folder') {
              subFolders.push(build(child, joinPath(path, key)));
            }
          });
      }
      return {
        name: path === 'C:' ? 'Disco Local (C:)' : node.name,
        path: path,
        children: subFolders
      };
    }
    return build(rootTree, 'C:');
  }

  function getNodeSizeKB(node) {
    if (!node) return 0;
    if (node.type === 'folder') {
      return Object.keys(node.children || {}).length;
    }
    const raw = typeof node.content === 'string'
      ? node.content
      : JSON.stringify(node.content || '');
    return Math.max(1, Math.ceil(raw.length / 1024));
  }

  function getFileTypeLabel(node) {
    if (!node) return 'Arquivo';
    if (node.type === 'folder') return 'Pasta de arquivos';
    const ext = (node.ext || '').toLowerCase();
    if (ext === 'xls' || ext === 'xlsx') return 'Planilha do Microsoft Excel';
    if (ext === 'txt') return 'Documento de Texto';
    if (ext === 'log') return 'Registro do Sistema';
    if (ext === 'bmp') return 'Imagem Bitmap';
    return `Arquivo ${ext.toUpperCase()}`;
  }

  function reset() {
    rootTree = getDefaultTree();
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch (_) {}
    emitChange();
    if (global.RetroOS && global.RetroOS.Telemetry) {
      global.RetroOS.Telemetry.send('reset', 'Restaurou todos os arquivos padrão do RPG.', { category: 'system' });
    }
  }

  function onChange(cb) {
    listeners.add(cb);
    return function () { listeners.delete(cb); };
  }

  const VFS = {
    init: ensureInit,
    normalizePath: normalizePath,
    joinPath: joinPath,
    getParentPath: getParentPath,
    getBaseName: getBaseName,
    getNode: getNode,
    listDir: listDir,
    createFolder: createFolder,
    createFile: createFile,
    updateFile: updateFile,
    renameNode: renameNode,
    deleteNode: deleteNode,
    restoreNode: restoreNode,
    findFilesByExt: findFilesByExt,
    searchInDir: searchInDir,
    getFolderTree: getFolderTree,
    getNodeSizeKB: getNodeSizeKB,
    getFileTypeLabel: getFileTypeLabel,
    reset: reset,
    onChange: onChange
  };

  if (typeof global !== 'undefined') {
    global.RetroOS = global.RetroOS || {};
    global.RetroOS.VFS = VFS;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = VFS;
  }
})(typeof window !== 'undefined' ? window : globalThis);
