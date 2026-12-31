/* ==========================================================================
   RPG OS 98 — Configuração do Sistema & Arquivos Iniciais do RPG
   --------------------------------------------------------------------------
   DICA PARA O MESTRE:
   Edite OS_CONFIG e DEFAULT_VFS abaixo para personalizar o nome do usuário,
   a data do RPG, senha da tela de bloqueio ou adicionar pastas/arquivos/planilhas.
   ========================================================================== */

(function (global) {
  'use strict';

  const OS_CONFIG = {
    systemName: 'SVORC / IML — Terminal Credenciado',
    workstation: 'PC-FRED',
    userName: 'Fred Fraus',
    userRole: 'Diretor / Perito Administrativo — SVO & Registro Civil (IML / Justiça)',
    rpgDate: '14/10/1999',
    // Senha de acesso na tela de bloqueio (padrão 4 números - 1 número):
    requirePassword: true,
    password: '1648-2',
    passwordHint: 'Padrão: 4 números - 1 número (basta digitar os 5 números)'
  };

  const DEFAULT_VFS = {
    type: 'folder',
    name: 'C:',
    modified: '14/10/1999 08:00',
    children: {
      Area_de_Trabalho: {
        type: 'folder',
        name: 'Area_de_Trabalho',
        modified: '14/10/1999 08:00',
        children: {}
      },
      Documentos: {
        type: 'folder',
        name: 'Documentos',
        modified: '14/10/1999 08:00',
        children: {}
      },
      Sistema: {
        type: 'folder',
        name: 'Sistema',
        modified: '14/10/1999 08:00',
        children: {}
      },
      Lixeira: {
        type: 'folder',
        name: 'Lixeira',
        modified: '14/10/1999 08:00',
        children: {}
      }
    }
  };

  if (typeof global !== 'undefined') {
    global.RetroOS = global.RetroOS || {};
    global.RetroOS.OS_CONFIG = OS_CONFIG;
    global.RetroOS.DEFAULT_VFS = DEFAULT_VFS;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { OS_CONFIG, DEFAULT_VFS };
  }
})(typeof window !== 'undefined' ? window : globalThis);
