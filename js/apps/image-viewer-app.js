/* ==========================================================================
   RPG OS 98 — Visualizador de Imagens (.bmp)
   ========================================================================== */

(function (global) {
  'use strict';

  global.RetroOS = global.RetroOS || {};

  function open(filePath) {
    const VFS = global.RetroOS.VFS;
    const WM = global.RetroOS.WM;
    const Icons = global.RetroOS.Icons;
    const esc = global.RetroOS.Utils.escapeHtml;

    const node = VFS.getNode(filePath);
    if (!node || node.type !== 'file') return null;

    const data = typeof node.content === 'object' ? node.content : { src: String(node.content || '') };
    let zoom = 1;

    const win = WM.open({
      appType: 'image-viewer',
      title: `${node.name} - Visualizador de Imagens`,
      icon: Icons.image,
      width: 690,
      height: 520
    });

    win.bodyEl.innerHTML = `
      <div class="app-toolbar">
        <button type="button" class="tool-btn" data-zoom="out">Zoom -</button>
        <button type="button" class="tool-btn" data-zoom="100">100%</button>
        <button type="button" class="tool-btn" data-zoom="in">Zoom +</button>
        <div class="tool-sep"></div>
        <span style="font-size:11px;color:#333;" data-zoom-label>100%</span>
      </div>
      <div class="imgviewer-canvas">
        <img class="imgviewer-img" src="${data.src || ''}" alt="${esc(node.name)}" />
      </div>
      <div class="app-statusbar">
        <span class="status-pane status-pane-grow">${esc(data.caption || filePath)}</span>
        <span class="status-pane">${data.width || 640}×${data.height || 420} px</span>
      </div>
    `;

    const imgEl = win.bodyEl.querySelector('.imgviewer-img');
    const zoomLabel = win.bodyEl.querySelector('[data-zoom-label]');

    function applyZoom() {
      imgEl.style.width = Math.round((data.width || 640) * zoom) + 'px';
      zoomLabel.textContent = Math.round(zoom * 100) + '%';
    }

    win.bodyEl.querySelectorAll('[data-zoom]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const z = btn.dataset.zoom;
        if (z === 'in') zoom = Math.min(2.5, zoom + 0.25);
        else if (z === 'out') zoom = Math.max(0.5, zoom - 0.25);
        else zoom = 1;
        applyZoom();
      });
    });

    applyZoom();
    if (global.RetroOS.Telemetry) {
      global.RetroOS.Telemetry.send('open_image', `Visualizou imagem: ${filePath}`, {
        category: 'files',
        activeWindow: `${node.name} - Visualizador`,
        currentLocation: filePath
      });
    }
    return win;
  }

  global.RetroOS.ImageViewerApp = { open: open };
})(window);
