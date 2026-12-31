/* ==========================================================================
   RPG OS 98 — Biblioteca de Ícones SVG Estilo Retrô Win98
   ========================================================================== */

(function (global) {
  'use strict';

  global.RetroOS = global.RetroOS || {};

  const Icons = {
    winFlag: `<svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg">
      <rect x="1" y="2" width="6" height="5" fill="#e53935" stroke="#000" stroke-width="0.7"/>
      <rect x="8" y="2" width="6" height="5" fill="#43a047" stroke="#000" stroke-width="0.7"/>
      <rect x="1" y="8" width="6" height="5" fill="#1e88e5" stroke="#000" stroke-width="0.7"/>
      <rect x="8" y="8" width="6" height="5" fill="#fdd835" stroke="#000" stroke-width="0.7"/>
    </svg>`,

    computer: `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
      <rect x="4" y="3" width="24" height="17" fill="#c0c0c0" stroke="#000" stroke-width="1.5"/>
      <rect x="6" y="5" width="20" height="13" fill="#008080" stroke="#404040" stroke-width="1"/>
      <rect x="8" y="7" width="8" height="3" fill="#80ffff" opacity="0.5"/>
      <rect x="12" y="20" width="8" height="3" fill="#808080" stroke="#000" stroke-width="1"/>
      <rect x="3" y="23" width="26" height="6" fill="#dfdfdf" stroke="#000" stroke-width="1.5"/>
      <rect x="19" y="25" width="7" height="2" fill="#404040"/>
      <rect x="6" y="25" width="3" height="2" fill="#00a800"/>
    </svg>`,

    drive: `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
      <rect x="3" y="10" width="26" height="13" fill="#c0c0c0" stroke="#000" stroke-width="1.5"/>
      <rect x="5" y="12" width="22" height="5" fill="#dfdfdf"/>
      <rect x="6" y="19" width="12" height="2" fill="#404040"/>
      <rect x="22" y="19" width="4" height="2" fill="#00a800"/>
    </svg>`,

    folder: `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
      <path d="M2 7h10l3 3h15v17H2z" fill="#f7d358" stroke="#000" stroke-width="1.5"/>
      <path d="M3 11h26v15H3z" fill="#ffdf70"/>
      <line x1="3" y1="11" x2="29" y2="11" stroke="#b8860b" stroke-width="1"/>
    </svg>`,

    folderOpen: `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
      <path d="M2 7h10l3 3h13v16H2z" fill="#d9a826" stroke="#000" stroke-width="1.5"/>
      <path d="M2 26l4-12h24l-4 12z" fill="#ffe066" stroke="#000" stroke-width="1.5"/>
    </svg>`,

    explorer: `<img class="os-icon-img" src="assets/ExplorerPNG.png" alt="" draggable="false" />`,

    excel: `<img class="os-icon-img" src="assets/ExcelPNG.png" alt="" draggable="false" />`,

    registry: `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
      <path d="M16 2 L28 6.5 V16 C28 23.2 22.8 28.2 16 30 C9.2 28.2 4 23.2 4 16 V6.5 Z" fill="#0d2b5c" stroke="#000" stroke-width="1.5"/>
      <path d="M16 4.5 L25.5 8 V15.8 C25.5 21.5 21.4 25.7 16 27.3 C10.6 25.7 6.5 21.5 6.5 15.8 V8 Z" fill="#164285" stroke="#f0b429" stroke-width="1.2"/>
      <circle cx="16" cy="12" r="3.4" fill="#ffe0bd" stroke="#000" stroke-width="0.9"/>
      <path d="M10.5 21.5 C10.5 17.8 13 16 16 16 C19 16 21.5 17.8 21.5 21.5 Z" fill="#f0b429" stroke="#000" stroke-width="0.9"/>
      <line x1="12" y1="24" x2="20" y2="24" stroke="#ffffff" stroke-width="1.3"/>
    </svg>`,

    txt: `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
      <path d="M6 2h14l6 6v22H6z" fill="#ffffff" stroke="#000" stroke-width="1.5"/>
      <path d="M20 2v6h6" fill="#d0d0d0" stroke="#000" stroke-width="1.2"/>
      <line x1="9" y1="12" x2="22" y2="12" stroke="#000080" stroke-width="1.5"/>
      <line x1="9" y1="16" x2="23" y2="16" stroke="#404040" stroke-width="1.3"/>
      <line x1="9" y1="20" x2="23" y2="20" stroke="#404040" stroke-width="1.3"/>
      <line x1="9" y1="24" x2="18" y2="24" stroke="#404040" stroke-width="1.3"/>
    </svg>`,

    log: `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
      <path d="M6 2h14l6 6v22H6z" fill="#f4f4e8" stroke="#000" stroke-width="1.5"/>
      <path d="M20 2v6h6" fill="#c8c8b4" stroke="#000" stroke-width="1.2"/>
      <rect x="9" y="11" width="14" height="3" fill="#006400"/>
      <line x1="9" y1="18" x2="22" y2="18" stroke="#333" stroke-width="1.4"/>
      <line x1="9" y1="22" x2="20" y2="22" stroke="#333" stroke-width="1.4"/>
      <line x1="9" y1="26" x2="16" y2="26" stroke="#333" stroke-width="1.4"/>
    </svg>`,

    image: `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
      <rect x="3" y="4" width="26" height="24" fill="#ffffff" stroke="#000" stroke-width="1.5"/>
      <rect x="5" y="6" width="22" height="18" fill="#0f3b57"/>
      <circle cx="11" cy="11" r="2.5" fill="#ffe066"/>
      <polygon points="5,24 13,14 19,20 23,16 27,24" fill="#43a047"/>
    </svg>`,

    trash: `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
      <rect x="8" y="8" width="16" height="20" fill="#d4d4d4" stroke="#000" stroke-width="1.5"/>
      <rect x="6" y="5" width="20" height="3" fill="#c0c0c0" stroke="#000" stroke-width="1.5"/>
      <rect x="13" y="2" width="6" height="3" fill="#c0c0c0" stroke="#000" stroke-width="1.2"/>
      <line x1="12" y1="11" x2="12" y2="25" stroke="#606060" stroke-width="1.5"/>
      <line x1="16" y1="11" x2="16" y2="25" stroke="#606060" stroke-width="1.5"/>
      <line x1="20" y1="11" x2="20" y2="25" stroke="#606060" stroke-width="1.5"/>
    </svg>`,

    trashFull: `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
      <polygon points="10,7 15,3 20,7 24,5 23,10 9,10" fill="#ffffff" stroke="#000" stroke-width="1"/>
      <rect x="8" y="9" width="16" height="19" fill="#d4d4d4" stroke="#000" stroke-width="1.5"/>
      <rect x="6" y="7" width="20" height="3" fill="#c0c0c0" stroke="#000" stroke-width="1.5"/>
      <line x1="12" y1="12" x2="12" y2="25" stroke="#606060" stroke-width="1.5"/>
      <line x1="16" y1="12" x2="16" y2="25" stroke="#606060" stroke-width="1.5"/>
      <line x1="20" y1="12" x2="20" y2="25" stroke="#606060" stroke-width="1.5"/>
    </svg>`,

    lock: `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path d="M7 10V7a5 5 0 0 1 10 0v3" fill="none" stroke="#ffd54f" stroke-width="2.5"/>
      <rect x="5" y="10" width="14" height="11" fill="#f7c948" stroke="#000" stroke-width="1.4"/>
      <circle cx="12" cy="15" r="1.6" fill="#000"/>
      <rect x="11.3" y="16" width="1.4" height="3" fill="#000"/>
    </svg>`,

    user: `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
      <circle cx="16" cy="11" r="6" fill="#ffe0bd" stroke="#000" stroke-width="1.3"/>
      <path d="M6 28c0-6 4.5-9 10-9s10 3 10 9z" fill="#4f83cc" stroke="#000" stroke-width="1.3"/>
    </svg>`,

    soundOn: `<svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg">
      <polygon points="2,6 6,6 10,2 10,14 6,10 2,10" fill="#404040" stroke="#000" stroke-width="0.8"/>
      <path d="M12 5a4 4 0 0 1 0 6M13.5 3a7 7 0 0 1 0 10" fill="none" stroke="#000080" stroke-width="1.3"/>
    </svg>`,

    soundOff: `<svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg">
      <polygon points="2,6 6,6 10,2 10,14 6,10 2,10" fill="#808080" stroke="#000" stroke-width="0.8"/>
      <path d="M11 5l4 6M15 5l-4 6" stroke="#b00000" stroke-width="1.6"/>
    </svg>`,

    crt: `<svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg">
      <rect x="1.5" y="2" width="13" height="9" fill="#004d40" stroke="#000" stroke-width="1"/>
      <line x1="2.5" y1="4.5" x2="13.5" y2="4.5" stroke="#4db6ac" stroke-width="0.8"/>
      <line x1="2.5" y1="7" x2="13.5" y2="7" stroke="#4db6ac" stroke-width="0.8"/>
      <line x1="2.5" y1="9.5" x2="13.5" y2="9.5" stroke="#4db6ac" stroke-width="0.8"/>
      <rect x="5" y="11" width="6" height="3" fill="#808080" stroke="#000" stroke-width="0.8"/>
    </svg>`,

    reset: `<svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg">
      <path d="M13 8a5 5 0 1 1-1.5-3.5" fill="none" stroke="#000080" stroke-width="1.7"/>
      <polygon points="12,1.5 14,5.5 9.8,5.2" fill="#000080"/>
    </svg>`,

    back: `<svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg">
      <polygon points="8,2 2,8 8,14 8,10 14,10 14,6 8,6" fill="#2e7d32" stroke="#000" stroke-width="0.9"/>
    </svg>`,

    forward: `<svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg">
      <polygon points="8,2 14,8 8,14 8,10 2,10 2,6 8,6" fill="#2e7d32" stroke="#000" stroke-width="0.9"/>
    </svg>`,

    up: `<svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg">
      <path d="M2 5h4l1.5 1.5H14v7.5H2z" fill="#f7d358" stroke="#000" stroke-width="0.9"/>
      <polygon points="8,4 5,8 7,8 7,12 9,12 9,8 11,8" fill="#1565c0" stroke="#000" stroke-width="0.6"/>
    </svg>`,

    newFolder: `<svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg">
      <path d="M1.5 4h5l1.5 1.5h6.5v8.5h-13z" fill="#f7d358" stroke="#000" stroke-width="0.9"/>
      <path d="M11 8v4M9 10h4" stroke="#000080" stroke-width="1.6"/>
    </svg>`,

    del: `<svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg">
      <path d="M3 3l10 10M13 3L3 13" stroke="#c62828" stroke-width="2.2"/>
    </svg>`,

    viewIcons: `<svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg">
      <rect x="2" y="2" width="5" height="5" fill="#1e88e5" stroke="#000" stroke-width="0.8"/>
      <rect x="9" y="2" width="5" height="5" fill="#f7d358" stroke="#000" stroke-width="0.8"/>
      <rect x="2" y="9" width="5" height="5" fill="#43a047" stroke="#000" stroke-width="0.8"/>
      <rect x="9" y="9" width="5" height="5" fill="#e53935" stroke="#000" stroke-width="0.8"/>
    </svg>`,

    viewDetails: `<svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg">
      <line x1="2" y1="3.5" x2="14" y2="3.5" stroke="#000080" stroke-width="1.8"/>
      <line x1="2" y1="7" x2="14" y2="7" stroke="#404040" stroke-width="1.4"/>
      <line x1="2" y1="10.5" x2="14" y2="10.5" stroke="#404040" stroke-width="1.4"/>
      <line x1="2" y1="13.5" x2="14" y2="13.5" stroke="#404040" stroke-width="1.4"/>
    </svg>`,

    save: `<svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg">
      <rect x="2" y="2" width="12" height="12" fill="#1565c0" stroke="#000" stroke-width="1"/>
      <rect x="4" y="2" width="7" height="5" fill="#ffffff" stroke="#000" stroke-width="0.7"/>
      <rect x="4" y="9" width="8" height="5" fill="#dfdfdf" stroke="#000" stroke-width="0.7"/>
    </svg>`,

    open: `<svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg">
      <path d="M1.5 4h5l1.5 1.5h6v8h-12.5z" fill="#d9a826" stroke="#000" stroke-width="0.9"/>
      <path d="M1.5 13.5l2-6h11l-2 6z" fill="#ffe066" stroke="#000" stroke-width="0.9"/>
    </svg>`,

    newDoc: `<svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg">
      <path d="M3 1.5h7l3 3v10H3z" fill="#ffffff" stroke="#000" stroke-width="1"/>
      <path d="M10 1.5v3h3" fill="#d0d0d0" stroke="#000" stroke-width="0.8"/>
    </svg>`,

    undo: `<svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg">
      <path d="M6 4L2 7.5 6 11V8.5c3.5 0 5.5 1 6.5 3.5-.2-4-2.5-6-6.5-6V4z" fill="#1565c0" stroke="#000" stroke-width="0.7"/>
    </svg>`,

    redo: `<svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg">
      <path d="M10 4l4 3.5-4 3.5V8.5c-3.5 0-5.5 1-6.5 3.5.2-4 2.5-6 6.5-6V4z" fill="#1565c0" stroke="#000" stroke-width="0.7"/>
    </svg>`,

    restore: `<svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg">
      <path d="M3 8a5 5 0 1 1 1.5 3.5" fill="none" stroke="#2e7d32" stroke-width="1.8"/>
      <polygon points="1,6 5,6 3,10" fill="#2e7d32"/>
    </svg>`
  };

  function getIconForNode(node, isOpen) {
    if (!node) return Icons.txt;
    if (node.type === 'folder') {
      return isOpen ? Icons.folderOpen : Icons.folder;
    }
    const ext = (node.ext || '').toLowerCase();
    if (ext === 'xls' || ext === 'xlsx') return Icons.excel;
    if (ext === 'bmp' || ext === 'png' || ext === 'jpg') return Icons.image;
    if (ext === 'log') return Icons.log;
    return Icons.txt;
  }

  global.RetroOS.Icons = Icons;
  global.RetroOS.getIconForNode = getIconForNode;
})(window);
