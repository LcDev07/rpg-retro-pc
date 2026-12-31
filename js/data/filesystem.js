/* ==========================================================================
   RPG OS 98 — Configuração do Sistema & Arquivos Iniciais do RPG
   --------------------------------------------------------------------------
   DICA PARA O MESTRE:
   Edite OS_CONFIG e DEFAULT_VFS abaixo para personalizar o nome do usuário,
   a data do RPG, ativar senha na tela de bloqueio ou trocar os arquivos/pistas.
   ========================================================================== */

(function (global) {
  'use strict';

  const OS_CONFIG = {
    systemName: 'Instituto São Lucas — Terminal Interno',
    workstation: 'ESTACAO-04',
    userName: 'Dr. Henrique Valença',
    userRole: 'Pesquisador Chefe — Setor de Arquivos',
    rpgDate: '14/10/1999',
    // Para ativar senha na tela de bloqueio no futuro, mude para true:
    requirePassword: false,
    password: '4092',
    passwordHint: 'Código do crachá de acesso do Subsolo (ver logs do sistema)'
  };

  function svgToDataUri(svg) {
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.trim());
  }

  const IMG_PLANTA_SUBSOLO = svgToDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" width="640" height="420" viewBox="0 0 640 420">
      <rect width="640" height="420" fill="#0b2447"/>
      <g stroke="#1b4978" stroke-width="1">
        <path d="M0 40H640M0 80H640M0 120H640M0 160H640M0 200H640M0 240H640M0 280H640M0 320H640M0 360H640"/>
        <path d="M40 0V420M80 0V420M120 0V420M160 0V420M200 0V420M240 0V420M280 0V420M320 0V420M360 0V420M400 0V420M440 0V420M480 0V420M520 0V420M560 0V420M600 0V420"/>
      </g>
      <rect x="20" y="20" width="600" height="380" fill="none" stroke="#7dd3fc" stroke-width="2.5"/>
      <text x="36" y="46" fill="#bae6fd" font-family="Courier New, monospace" font-size="15" font-weight="bold">PLANTA BAIXA — SUBSOLO B2 (REV. 1998 // CONFIDENCIAL)</text>
      <line x1="20" y1="58" x2="620" y2="58" stroke="#7dd3fc" stroke-width="1.2"/>

      <!-- Salas -->
      <rect x="50" y="85" width="170" height="125" fill="#0f3564" stroke="#e0f2fe" stroke-width="2"/>
      <text x="72" y="138" fill="#ffffff" font-family="Courier New, monospace" font-size="13">SALA DO REATOR</text>
      <text x="86" y="158" fill="#7dd3fc" font-family="Courier New, monospace" font-size="11">GERADOR AUX.</text>

      <rect x="220" y="85" width="175" height="125" fill="#0f3564" stroke="#e0f2fe" stroke-width="2"/>
      <text x="255" y="142" fill="#ffffff" font-family="Courier New, monospace" font-size="13">ARQUIVO MORTO</text>
      <text x="252" y="160" fill="#7dd3fc" font-family="Courier New, monospace" font-size="11">ESTACAO-04 AQUI</text>

      <rect x="395" y="85" width="190" height="125" fill="#2c1630" stroke="#f87171" stroke-width="2.2" stroke-dasharray="6 4"/>
      <text x="434" y="136" fill="#fecaca" font-family="Courier New, monospace" font-size="13" font-weight="bold">CÂMARA 04</text>
      <text x="424" y="156" fill="#fca5a5" font-family="Courier New, monospace" font-size="11">[ACESSO RESTRITO]</text>
      <text x="442" y="176" fill="#fde047" font-family="Courier New, monospace" font-size="11">CÓD: #4092</text>

      <!-- Corredor Central -->
      <rect x="50" y="210" width="535" height="58" fill="#133d73" stroke="#e0f2fe" stroke-width="2"/>
      <text x="220" y="244" fill="#bae6fd" font-family="Courier New, monospace" font-size="13">CORREDOR PRINCIPAL — CAM-04</text>
      <circle cx="490" cy="239" r="6" fill="#ef4444"/>

      <!-- Salas Inferiores -->
      <rect x="50" y="268" width="245" height="105" fill="#0f3564" stroke="#e0f2fe" stroke-width="2"/>
      <text x="98" y="324" fill="#ffffff" font-family="Courier New, monospace" font-size="13">LABORATÓRIO DE AMOSTRAS</text>

      <rect x="295" y="268" width="145" height="105" fill="#0f3564" stroke="#e0f2fe" stroke-width="2"/>
      <text x="322" y="324" fill="#ffffff" font-family="Courier New, monospace" font-size="13">ELEVADOR B2</text>

      <rect x="440" y="268" width="145" height="105" fill="#111827" stroke="#facc15" stroke-width="2" stroke-dasharray="4 3"/>
      <text x="454" y="316" fill="#fef08a" font-family="Courier New, monospace" font-size="12">??? PASSAGEM</text>
      <text x="462" y="336" fill="#fef08a" font-family="Courier New, monospace" font-size="11">NÃO LISTADA</text>
    </svg>
  `);

  const IMG_CAMERA_04 = svgToDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" width="640" height="420" viewBox="0 0 640 420">
      <rect width="640" height="420" fill="#0c120e"/>
      <!-- Corredor em perspectiva -->
      <polygon points="0,0 210,120 210,300 0,420" fill="#18231c"/>
      <polygon points="640,0 430,120 430,300 640,420" fill="#141e17"/>
      <rect x="210" y="120" width="220" height="180" fill="#1d2c22" stroke="#3b5743" stroke-width="2"/>
      <!-- Porta da Câmara 04 -->
      <rect x="268" y="148" width="104" height="152" fill="#101813" stroke="#5c7e66" stroke-width="2"/>
      <rect x="356" y="218" width="10" height="16" fill="#86efac"/>
      <!-- Luz do teto -->
      <polygon points="260,30 380,30 350,62 290,62" fill="#86efac" opacity="0.45"/>
      <!-- Silhueta suspeita -->
      <ellipse cx="305" cy="208" rx="14" ry="17" fill="#050806"/>
      <path d="M282 298 L289 226 Q305 220 321 226 L329 298 Z" fill="#050806"/>
      <!-- Linhas de varredura CCTV -->
      <g stroke="#000" stroke-opacity="0.32" stroke-width="2">
        <path d="M0 10H640M0 24H640M0 38H640M0 52H640M0 66H640M0 80H640M0 94H640M0 108H640M0 122H640M0 136H640M0 150H640M0 164H640M0 178H640M0 192H640M0 206H640M0 220H640M0 234H640M0 248H640M0 262H640M0 276H640M0 290H640M0 304H640M0 318H640M0 332H640M0 346H640M0 360H640M0 374H640M0 388H640M0 402H640"/>
      </g>
      <!-- HUD CCTV -->
      <circle cx="34" cy="30" r="6" fill="#ef4444"/>
      <text x="48" y="35" fill="#bbf7d0" font-family="Courier New, monospace" font-size="16" font-weight="bold">REC  CAM-04 // CORREDOR SUBSOLO B2</text>
      <text x="24" y="396" fill="#bbf7d0" font-family="Courier New, monospace" font-size="15">13/10/1999  02:14:09  [SINAL INSTÁVEL - INTERFERÊNCIA EM 442Hz]</text>
    </svg>
  `);

  const DEFAULT_VFS = {
    type: 'folder',
    name: 'C:',
    modified: '14/10/1999 08:00',
    children: {
      Area_de_Trabalho: {
        type: 'folder',
        name: 'Area_de_Trabalho',
        modified: '14/10/1999 08:15',
        children: {
          'LEIA-ME_URGENTE.txt': {
            type: 'file',
            ext: 'txt',
            name: 'LEIA-ME_URGENTE.txt',
            modified: '14/10/1999 01:47',
            content:
`SE VOCÊ ENCONTROU ESTE TERMINAL LIGADO, LEIA COM ATENÇÃO.

Eles fecharam o acesso ao Subsolo B2 logo depois da queda de energia do dia 09/10.
Não acredite nos relatórios oficiais da Diretoria.

Verifique três coisas imediatamente:
1. Abra "Orcamento_Laboratorio.xls" aqui na Área de Trabalho. Olhe a linha 8 da primeira aba e a aba "Verbas_Secretas".
2. Entre em C:\\Documentos\\Evidencias e veja a planta do subsolo e o registro da câmera 04.
3. Confira a Lixeira — tentei apagar um arquivo ontem à noite quando ouvi passos no corredor.

Se o alarme tocar, não use o elevador.
— Dr. Henrique Valença (14/10/1999, 01:47)`
          },
          'Orcamento_Laboratorio.xls': {
            type: 'file',
            ext: 'xls',
            name: 'Orcamento_Laboratorio.xls',
            modified: '13/10/1999 22:18',
            content: {
              activeSheet: 0,
              sheets: [
                {
                  name: 'Despesas_Q3',
                  colWidths: { A: 84, B: 230, C: 65, D: 110, E: 120, F: 110 },
                  cells: {
                    A1: { v: 'Código', s: { bold: true, bg: '#000080', color: '#ffffff', align: 'center' } },
                    B1: { v: 'Descrição do Item', s: { bold: true, bg: '#000080', color: '#ffffff' } },
                    C1: { v: 'Qtd', s: { bold: true, bg: '#000080', color: '#ffffff', align: 'center' } },
                    D1: { v: 'Valor Unit.', s: { bold: true, bg: '#000080', color: '#ffffff', align: 'right' } },
                    E1: { v: 'Total', s: { bold: true, bg: '#000080', color: '#ffffff', align: 'right' } },
                    F1: { v: 'Status', s: { bold: true, bg: '#000080', color: '#ffffff', align: 'center' } },

                    A2: { v: 'LAB-101' }, B2: { v: 'Reagentes Químicos Padrão' }, C2: { v: '12', s: { align: 'center' } }, D2: { v: '420', s: { fmt: 'currency' } }, E2: { v: '=C2*D2', s: { fmt: 'currency' } }, F2: { v: '=SE(E2>10000; "AUDITORIA"; "OK")', s: { align: 'center' } },
                    A3: { v: 'LAB-102' }, B3: { v: 'Filtros HEPA Sala Limpa' }, C3: { v: '6', s: { align: 'center' } }, D3: { v: '850', s: { fmt: 'currency' } }, E3: { v: '=C3*D3', s: { fmt: 'currency' } }, F3: { v: '=SE(E3>10000; "AUDITORIA"; "OK")', s: { align: 'center' } },
                    A4: { v: 'LAB-103' }, B4: { v: 'Manutenção Osciloscópio' }, C4: { v: '2', s: { align: 'center' } }, D4: { v: '1650', s: { fmt: 'currency' } }, E4: { v: '=C4*D4', s: { fmt: 'currency' } }, F4: { v: '=SE(E4>10000; "AUDITORIA"; "OK")', s: { align: 'center' } },
                    A5: { v: 'LAB-104' }, B5: { v: 'Fitas Magnéticas de Backup' }, C5: { v: '30', s: { align: 'center' } }, D5: { v: '95', s: { fmt: 'currency' } }, E5: { v: '=C5*D5', s: { fmt: 'currency' } }, F5: { v: '=SE(E5>10000; "AUDITORIA"; "OK")', s: { align: 'center' } },
                    A6: { v: 'LAB-105' }, B6: { v: 'Equipamento de Isolamento Acústico' }, C6: { v: '4', s: { align: 'center' } }, D6: { v: '3100', s: { fmt: 'currency' } }, E6: { v: '=C6*D6', s: { fmt: 'currency' } }, F6: { v: '=SE(E6>10000; "AUDITORIA"; "OK")', s: { align: 'center', bg: '#fff3cd', bold: true } },
                    A7: { v: 'LAB-106' }, B7: { v: 'Cilindros de Nitrogênio Líquido' }, C7: { v: '8', s: { align: 'center' } }, D7: { v: '540', s: { fmt: 'currency' } }, E7: { v: '=C7*D7', s: { fmt: 'currency' } }, F7: { v: '=SE(E7>10000; "AUDITORIA"; "OK")', s: { align: 'center' } },
                    A8: { v: 'EXT-999', s: { bg: '#fde8e8', bold: true } }, B8: { v: 'Fornecedor Fantasma - Setor B4', s: { bg: '#fde8e8', bold: true, color: '#8b0000' } }, C8: { v: '1', s: { bg: '#fde8e8', align: 'center' } }, D8: { v: '24500', s: { bg: '#fde8e8', fmt: 'currency' } }, E8: { v: '=C8*D8', s: { bg: '#fde8e8', fmt: 'currency', bold: true } }, F8: { v: '=SE(E8>10000; "AUDITORIA"; "OK")', s: { bg: '#fde8e8', color: '#8b0000', bold: true, align: 'center' } },

                    B9: { v: 'TOTAL GERAL Q3', s: { bold: true, bg: '#dfdfdf' } }, E9: { v: '=SOMA(E2:E8)', s: { bold: true, bg: '#dfdfdf', fmt: 'currency' } },
                    B10: { v: 'MÉDIA POR ITEM', s: { italic: true } }, E10: { v: '=MEDIA(E2:E8)', s: { fmt: 'currency' } },
                    B11: { v: 'ITENS EM AUDITORIA', s: { bold: true } }, E11: { v: '=CONT.SE(F2:F8; "AUDITORIA")', s: { bold: true, align: 'right' } }
                  }
                },
                {
                  name: 'Verbas_Secretas',
                  colWidths: { A: 210, B: 120, C: 120, D: 120, E: 160 },
                  cells: {
                    A1: { v: 'Centro de Custo', s: { bold: true, bg: '#1d6f42', color: '#ffffff' } },
                    B1: { v: 'Verba Aprovada', s: { bold: true, bg: '#1d6f42', color: '#ffffff', align: 'right' } },
                    C1: { v: 'Gasto Real', s: { bold: true, bg: '#1d6f42', color: '#ffffff', align: 'right' } },
                    D1: { v: 'Saldo', s: { bold: true, bg: '#1d6f42', color: '#ffffff', align: 'right' } },
                    E1: { v: 'Situação', s: { bold: true, bg: '#1d6f42', color: '#ffffff', align: 'center' } },

                    A2: { v: 'Laboratório Q3 (vinculado)' }, B2: { v: '35000', s: { fmt: 'currency' } }, C2: { v: '=Despesas_Q3!E9', s: { fmt: 'currency' } }, D2: { v: '=B2-C2', s: { fmt: 'currency' } }, E2: { v: '=SE(D2<0; "ESTOURO DE VERBA"; "REGULAR")', s: { align: 'center', color: '#8b0000', bold: true } },
                    A3: { v: 'Subsolo B2 — Manutenção' }, B3: { v: '18000', s: { fmt: 'currency' } }, C3: { v: '17400', s: { fmt: 'currency' } }, D3: { v: '=B3-C3', s: { fmt: 'currency' } }, E3: { v: '=SE(D3<0; "ESTOURO DE VERBA"; "REGULAR")', s: { align: 'center' } },
                    A4: { v: 'Projeto Éter — Câmara 04' }, B4: { v: '50000', s: { fmt: 'currency' } }, C4: { v: '64200', s: { fmt: 'currency' } }, D4: { v: '=B4-C4', s: { fmt: 'currency' } }, E4: { v: '=SE(D4<0; "ESTOURO DE VERBA"; "REGULAR")', s: { align: 'center', color: '#8b0000', bold: true } },

                    A5: { v: 'TOTAIS CONSOLIDADOS', s: { bold: true, bg: '#dfdfdf' } }, B5: { v: '=SOMA(B2:B4)', s: { bold: true, bg: '#dfdfdf', fmt: 'currency' } }, C5: { v: '=SOMA(C2:C4)', s: { bold: true, bg: '#dfdfdf', fmt: 'currency' } }, D5: { v: '=SOMA(D2:D4)', s: { bold: true, bg: '#dfdfdf', fmt: 'currency', color: '#8b0000' } }
                  }
                }
              ]
            }
          }
        }
      },

      Documentos: {
        type: 'folder',
        name: 'Documentos',
        modified: '13/10/1999 19:40',
        children: {
          'Relatorio_Incidente_09.txt': {
            type: 'file',
            ext: 'txt',
            name: 'Relatorio_Incidente_09.txt',
            modified: '10/10/1999 09:12',
            content:
`RELATÓRIO INTERNO DE INCIDENTE #09-99
Data do ocorrido: 09/10/1999 — 03:18h
Local: Subsolo B2 — Corredor da Câmara 04

RESUMO:
Às 03:18h houve queda abrupta de tensão nos quadros secundários do Subsolo B2.
O gerador auxiliar entrou em operação após 14 segundos, porém durante o blecaute
os sensores acústicos registraram um pulso contínuo em 442 Hz vindo de trás da
parede leste da Câmara 04 (onde, segundo a planta antiga, existe apenas concreto).

O segurança de plantão relatou ter ouvido batidas metálicas ritmadas.
A Diretoria determinou sigilo absoluto e proibiu novas medições sem autorização.`
          },

          'Contatos_Internos.xls': {
            type: 'file',
            ext: 'xls',
            name: 'Contatos_Internos.xls',
            modified: '04/10/1999 14:05',
            content: {
              activeSheet: 0,
              sheets: [
                {
                  name: 'Equipe',
                  colWidths: { A: 85, B: 190, C: 120, D: 80, E: 110 },
                  cells: {
                    A1: { v: 'Crachá', s: { bold: true, bg: '#000080', color: '#ffffff', align: 'center' } },
                    B1: { v: 'Nome Completo', s: { bold: true, bg: '#000080', color: '#ffffff' } },
                    C1: { v: 'Departamento', s: { bold: true, bg: '#000080', color: '#ffffff' } },
                    D1: { v: 'Ramal', s: { bold: true, bg: '#000080', color: '#ffffff', align: 'center' } },
                    E1: { v: 'Nível Acesso', s: { bold: true, bg: '#000080', color: '#ffffff', align: 'center' } },

                    A2: { v: '#4092', s: { align: 'center', bg: '#fff3cd', bold: true } }, B2: { v: 'Dr. Henrique Valença' }, C2: { v: 'Pesquisa' }, D2: { v: '204', s: { align: 'center' } }, E2: { v: 'Nível 4 (B2)', s: { align: 'center' } },
                    A3: { v: '#3118', s: { align: 'center' } }, B3: { v: 'Dra. Clara Mendonça' }, C3: { v: 'Médico' }, D3: { v: '219', s: { align: 'center' } }, E3: { v: 'Nível 3', s: { align: 'center' } },
                    A4: { v: '#1001', s: { align: 'center' } }, B4: { v: 'Arthur Azevedo' }, C4: { v: 'Diretoria' }, D4: { v: '101', s: { align: 'center' } }, E4: { v: 'Nível 5 (Total)', s: { align: 'center' } },
                    A5: { v: '#2740', s: { align: 'center' } }, B5: { v: 'Sérgio Nogueira' }, C5: { v: 'Segurança' }, D5: { v: '112', s: { align: 'center' } }, E5: { v: 'Nível 3 (B2)', s: { align: 'center' } },
                    A6: { v: '#4088', s: { align: 'center' } }, B6: { v: 'Helena Prado' }, C6: { v: 'Pesquisa' }, D6: { v: '207', s: { align: 'center' } }, E6: { v: 'Nível 3', s: { align: 'center' } },
                    A7: { v: '#3125', s: { align: 'center' } }, B7: { v: 'Dr. Fábio Lemos' }, C7: { v: 'Médico' }, D7: { v: '222', s: { align: 'center' } }, E7: { v: 'Nível 2', s: { align: 'center' } },
                    A8: { v: '#2755', s: { align: 'center' } }, B8: { v: 'Marcos Teixeira' }, C8: { v: 'Segurança' }, D8: { v: '115', s: { align: 'center' } }, E8: { v: 'Nível 2', s: { align: 'center' } },

                    A10: { v: 'RESUMO POR SETOR', s: { bold: true, bg: '#dfdfdf' } }, B10: { v: 'Funcionários', s: { bold: true, bg: '#dfdfdf', align: 'center' } },
                    A11: { v: 'Pesquisa' }, B11: { v: '=CONT.SE(C2:C8; "Pesquisa")', s: { align: 'center' } },
                    A12: { v: 'Médico' }, B12: { v: '=CONT.SE(C2:C8; "Médico")', s: { align: 'center' } },
                    A13: { v: 'Segurança' }, B13: { v: '=CONT.SE(C2:C8; "Segurança")', s: { align: 'center' } },
                    A14: { v: 'Total Cadastrado', s: { bold: true } }, B14: { v: '=CONT.VALORES(B2:B8)', s: { bold: true, align: 'center' } }
                  }
                }
              ]
            }
          },

          Evidencias: {
            type: 'folder',
            name: 'Evidencias',
            modified: '13/10/1999 23:50',
            children: {
              'Planta_Subsolo_B2.bmp': {
                type: 'file',
                ext: 'bmp',
                name: 'Planta_Subsolo_B2.bmp',
                modified: '11/10/1999 16:22',
                content: {
                  src: IMG_PLANTA_SUBSOLO,
                  width: 640,
                  height: 420,
                  caption: 'Planta confidencial do Subsolo B2 — notar a passagem não listada ao lado do elevador.'
                }
              },
              'Foto_Camera_04.bmp': {
                type: 'file',
                ext: 'bmp',
                name: 'Foto_Camera_04.bmp',
                modified: '13/10/1999 02:15',
                content: {
                  src: IMG_CAMERA_04,
                  width: 640,
                  height: 420,
                  caption: 'Captura CAM-04 (13/10/1999 02:14:09) — indivíduo não identificado diante da Câmara 04.'
                }
              },
              'Analise_Amostras.xls': {
                type: 'file',
                ext: 'xls',
                name: 'Analise_Amostras.xls',
                modified: '13/10/1999 18:45',
                content: {
                  activeSheet: 0,
                  sheets: [
                    {
                      name: 'Leituras_B2',
                      colWidths: { A: 95, B: 100, C: 105, D: 110, E: 110 },
                      cells: {
                        A1: { v: 'Amostra', s: { bold: true, bg: '#1d6f42', color: '#ffffff', align: 'center' } },
                        B1: { v: 'Data', s: { bold: true, bg: '#1d6f42', color: '#ffffff', align: 'center' } },
                        C1: { v: 'Freq (Hz)', s: { bold: true, bg: '#1d6f42', color: '#ffffff', align: 'right' } },
                        D1: { v: 'Índice Éter', s: { bold: true, bg: '#1d6f42', color: '#ffffff', align: 'right' } },
                        E1: { v: 'Alerta', s: { bold: true, bg: '#1d6f42', color: '#ffffff', align: 'center' } },

                        A2: { v: 'AM-01', s: { align: 'center' } }, B2: { v: '05/10/1999', s: { align: 'center' } }, C2: { v: '120' }, D2: { v: '34.5' }, E2: { v: '=SE(D2>85; "CRÍTICO"; "NORMAL")', s: { align: 'center' } },
                        A3: { v: 'AM-02', s: { align: 'center' } }, B3: { v: '07/10/1999', s: { align: 'center' } }, C3: { v: '215' }, D3: { v: '58.2' }, E3: { v: '=SE(D3>85; "CRÍTICO"; "NORMAL")', s: { align: 'center' } },
                        A4: { v: 'AM-03', s: { align: 'center' } }, B4: { v: '09/10/1999', s: { align: 'center' } }, C4: { v: '442', s: { bg: '#fde8e8', bold: true } }, D4: { v: '96.8', s: { bg: '#fde8e8', bold: true } }, E4: { v: '=SE(D4>85; "CRÍTICO"; "NORMAL")', s: { bg: '#fde8e8', color: '#8b0000', bold: true, align: 'center' } },
                        A5: { v: 'AM-04', s: { align: 'center' } }, B5: { v: '10/10/1999', s: { align: 'center' } }, C5: { v: '380' }, D5: { v: '79.0' }, E5: { v: '=SE(D5>85; "CRÍTICO"; "NORMAL")', s: { align: 'center' } },
                        A6: { v: 'AM-05', s: { align: 'center' } }, B6: { v: '12/10/1999', s: { align: 'center' } }, C6: { v: '441', s: { bg: '#fde8e8', bold: true } }, D6: { v: '91.4', s: { bg: '#fde8e8', bold: true } }, E6: { v: '=SE(D6>85; "CRÍTICO"; "NORMAL")', s: { bg: '#fde8e8', color: '#8b0000', bold: true, align: 'center' } },
                        A7: { v: 'AM-06', s: { align: 'center' } }, B7: { v: '13/10/1999', s: { align: 'center' } }, C7: { v: '445', s: { bg: '#fde8e8', bold: true } }, D7: { v: '99.1', s: { bg: '#fde8e8', bold: true } }, E7: { v: '=SE(D7>85; "CRÍTICO"; "NORMAL")', s: { bg: '#fde8e8', color: '#8b0000', bold: true, align: 'center' } },

                        A9: { v: 'MÁXIMO', s: { bold: true, bg: '#dfdfdf' } }, C9: { v: '=MAX(C2:C7)', s: { bold: true, bg: '#dfdfdf' } }, D9: { v: '=MAX(D2:D7)', s: { bold: true, bg: '#dfdfdf' } },
                        A10: { v: 'MÍNIMO', s: { bold: true } }, C10: { v: '=MIN(C2:C7)' }, D10: { v: '=MIN(D2:D7)' },
                        A11: { v: 'MÉDIA', s: { bold: true } }, C11: { v: '=ARRED(MEDIA(C2:C7); 1)' }, D11: { v: '=ARRED(MEDIA(D2:D7); 1)' },
                        A12: { v: 'ALERTAS CRÍTICOS', s: { bold: true, color: '#8b0000' } }, D12: { v: '=CONT.SE(E2:E7; "CRÍTICO")', s: { bold: true, color: '#8b0000' } }
                      }
                    }
                  ]
                }
              },
              'Transcricao_Fita_03.txt': {
                type: 'file',
                ext: 'txt',
                name: 'Transcricao_Fita_03.txt',
                modified: '12/10/1999 20:30',
                content:
`TRANSCRIÇÃO DE ÁUDIO — FITA CASSETE #03
Gravado em: 12/10/1999 | Microfone da Câmara 04

[00:00:12] (Ruído estático constante, zumbido grave)
[00:00:28] DR. VALENÇA: "Iniciando teste de ressonância com o Sujeito 07. Frequência estável."
[00:01:04] SUJEITO 07: "O senhor também está ouvindo o relógio atrás da parede?"
[00:01:11] DR. VALENÇA: "Não há nenhum relógio aí, apenas isolamento de chumbo."
[00:01:19] (Som metálico grave — frequência sobe para 442 Hz)
[00:01:26] SUJEITO 07: "Ele sabe o número do seu crachá, doutor."
[00:01:31] (Corte brusco na gravação)`
              }
            }
          },

          Registros_Medicos: {
            type: 'folder',
            name: 'Registros_Medicos',
            modified: '13/10/1999 17:10',
            children: {
              'Triagem_Pacientes.xls': {
                type: 'file',
                ext: 'xls',
                name: 'Triagem_Pacientes.xls',
                modified: '13/10/1999 17:05',
                content: {
                  activeSheet: 0,
                  sheets: [
                    {
                      name: 'Sujeitos',
                      colWidths: { A: 105, B: 110, C: 80, D: 115, E: 105 },
                      cells: {
                        A1: { v: 'Código', s: { bold: true, bg: '#000080', color: '#ffffff', align: 'center' } },
                        B1: { v: 'Setor', s: { bold: true, bg: '#000080', color: '#ffffff', align: 'center' } },
                        C1: { v: 'BPM', s: { bold: true, bg: '#000080', color: '#ffffff', align: 'right' } },
                        D1: { v: 'Dosagem (ml)', s: { bold: true, bg: '#000080', color: '#ffffff', align: 'right' } },
                        E1: { v: 'Risco', s: { bold: true, bg: '#000080', color: '#ffffff', align: 'center' } },

                        A2: { v: 'SUJ-02', s: { align: 'center' } }, B2: { v: 'Ala Norte', s: { align: 'center' } }, C2: { v: '76' }, D2: { v: '20' }, E2: { v: '=SE(OU(C2>110; D2>45); "ALTO"; "ESTÁVEL")', s: { align: 'center' } },
                        A3: { v: 'SUJ-04', s: { align: 'center' } }, B3: { v: 'Ala Norte', s: { align: 'center' } }, C3: { v: '88' }, D3: { v: '30' }, E3: { v: '=SE(OU(C3>110; D3>45); "ALTO"; "ESTÁVEL")', s: { align: 'center' } },
                        A4: { v: 'SUJ-05', s: { align: 'center' } }, B4: { v: 'Subsolo B1', s: { align: 'center' } }, C4: { v: '118', s: { bg: '#fde8e8' } }, D4: { v: '40' }, E4: { v: '=SE(OU(C4>110; D4>45); "ALTO"; "ESTÁVEL")', s: { align: 'center', color: '#8b0000', bold: true } },
                        A5: { v: 'SUJ-06', s: { align: 'center' } }, B5: { v: 'Subsolo B1', s: { align: 'center' } }, C5: { v: '92' }, D5: { v: '35' }, E5: { v: '=SE(OU(C5>110; D5>45); "ALTO"; "ESTÁVEL")', s: { align: 'center' } },
                        A6: { v: 'SUJ-07', s: { align: 'center', bg: '#fde8e8', bold: true } }, B6: { v: 'Câmara 04', s: { align: 'center', bg: '#fde8e8' } }, C6: { v: '142', s: { bg: '#fde8e8', bold: true } }, D6: { v: '60', s: { bg: '#fde8e8', bold: true } }, E6: { v: '=SE(OU(C6>110; D6>45); "ALTO"; "ESTÁVEL")', s: { align: 'center', bg: '#fde8e8', color: '#8b0000', bold: true } },
                        A7: { v: 'SUJ-08', s: { align: 'center' } }, B7: { v: 'Ala Sul', s: { align: 'center' } }, C7: { v: '71' }, D7: { v: '15' }, E7: { v: '=SE(OU(C7>110; D7>45); "ALTO"; "ESTÁVEL")', s: { align: 'center' } },

                        A9: { v: 'MÉDIAS GERAIS', s: { bold: true, bg: '#dfdfdf' } }, C9: { v: '=ARRED(MEDIA(C2:C7); 1)', s: { bold: true, bg: '#dfdfdf' } }, D9: { v: '=ARRED(MEDIA(D2:D7); 1)', s: { bold: true, bg: '#dfdfdf' } },
                        A10: { v: 'PACIENTES EM RISCO ALTO', s: { bold: true } }, D10: { v: '=CONT.SE(E2:E7; "ALTO")', s: { bold: true, color: '#8b0000' } }
                      }
                    }
                  ]
                }
              },
              'Nota_Dr_Valenca.txt': {
                type: 'file',
                ext: 'txt',
                name: 'Nota_Dr_Valenca.txt',
                modified: '13/10/1999 17:09',
                content:
`OBSERVAÇÃO CLÍNICA — SUJEITO 07

A dosagem de 60 ml foi ordenada diretamente por Arthur Azevedo (Diretoria),
contra minha recomendação formal. Desde ontem o Sujeito 07 desenha o mesmo
símbolo geométrico em todas as folhas que encontra e afirma que a passagem
ao lado do elevador B2 foi aberta por dentro.`
              }
            }
          },

          Financeiro: {
            type: 'folder',
            name: 'Financeiro',
            modified: '12/10/1999 15:00',
            children: {
              'Pagamentos_Externos.xls': {
                type: 'file',
                ext: 'xls',
                name: 'Pagamentos_Externos.xls',
                modified: '12/10/1999 14:58',
                content: {
                  activeSheet: 0,
                  sheets: [
                    {
                      name: 'Remessas_99',
                      colWidths: { A: 95, B: 215, C: 120, D: 105 },
                      cells: {
                        A1: { v: 'Data', s: { bold: true, bg: '#1d6f42', color: '#ffffff', align: 'center' } },
                        B1: { v: 'Destinatário', s: { bold: true, bg: '#1d6f42', color: '#ffffff' } },
                        C1: { v: 'Valor (R$)', s: { bold: true, bg: '#1d6f42', color: '#ffffff', align: 'right' } },
                        D1: { v: '% do Total', s: { bold: true, bg: '#1d6f42', color: '#ffffff', align: 'right' } },

                        A2: { v: '12/07/1999', s: { align: 'center' } }, B2: { v: 'Vértice Importações Ltda.' }, C2: { v: '14200', s: { fmt: 'currency' } }, D2: { v: '=C2/$C$7', s: { fmt: 'percent' } },
                        A3: { v: '03/08/1999', s: { align: 'center' } }, B3: { v: 'Consultoria Solaris (Genebra)' }, C3: { v: '38500', s: { fmt: 'currency' } }, D3: { v: '=C3/$C$7', s: { fmt: 'percent' } },
                        A4: { v: '19/08/1999', s: { align: 'center' } }, B4: { v: 'Laboratórios K. Vance' }, C4: { v: '22000', s: { fmt: 'currency' } }, D4: { v: '=C4/$C$7', s: { fmt: 'percent' } },
                        A5: { v: '07/09/1999', s: { align: 'center' } }, B5: { v: 'Conta Numerada #884-B (Cayman)', s: { bg: '#fde8e8', bold: true, color: '#8b0000' } }, C5: { v: '64200', s: { fmt: 'currency', bg: '#fde8e8', bold: true } }, D5: { v: '=C5/$C$7', s: { fmt: 'percent', bg: '#fde8e8', bold: true } },
                        A6: { v: '01/10/1999', s: { align: 'center' } }, B6: { v: 'Blindagem Estrutural Sul S.A.' }, C6: { v: '19600', s: { fmt: 'currency' } }, D6: { v: '=C6/$C$7', s: { fmt: 'percent' } },

                        B7: { v: 'TOTAL TRANSFERIDO', s: { bold: true, bg: '#dfdfdf' } }, C7: { v: '=SOMA(C2:C6)', s: { bold: true, bg: '#dfdfdf', fmt: 'currency' } }, D7: { v: '=SOMA(D2:D6)', s: { bold: true, bg: '#dfdfdf', fmt: 'percent' } }
                      }
                    }
                  ]
                }
              }
            }
          }
        }
      },

      Sistema: {
        type: 'folder',
        name: 'Sistema',
        modified: '14/10/1999 02:13',
        children: {
          'config_terminal.log': {
            type: 'file',
            ext: 'log',
            name: 'config_terminal.log',
            modified: '14/10/1999 02:13',
            content:
`[1999-10-13 08:01:12] BOOT OK — ESTACAO-04 (RPG OS 98 v4.10)
[1999-10-13 08:02:05] LOGIN: H.VALENCA (CRACHA #4092) — OK
[1999-10-13 19:44:31] LOGOFF: H.VALENCA
[1999-10-14 01:41:09] LOGIN: H.VALENCA (CRACHA #4092) — OK
[1999-10-14 01:48:22] FILE_MOVE: RASCUNHO_DEMISSAO.txt -> C:\\Lixeira
[1999-10-14 01:48:25] FILE_MOVE: Planilha_Oculta_Backup.xls -> C:\\Lixeira
[1999-10-14 02:13:04] WARN: ACESSO REMOTO DETECTADO — PORTA SUBSOLO B2 DESTRAVADA COM CRACHA #4092
[1999-10-14 02:14:09] CAM-04: FRAME SALVO EM C:\\Documentos\\Evidencias\\Foto_Camera_04.bmp`
          },
          'manual_mestre_rpg.txt': {
            type: 'file',
            ext: 'txt',
            name: 'manual_mestre_rpg.txt',
            modified: '14/10/1999 08:00',
            content:
`GUIA RÁPIDO DO SISTEMA (RPG OS 98)
==================================
- Todas as alterações em textos, pastas e planilhas ficam salvas no navegador (localStorage).
- Para resetar o PC ao estado inicial entre sessões, clique no ícone de Restaurar na barra inferior direita ou no Menu Iniciar.
- Para personalizar os arquivos, textos, planilhas ou ativar senha na tela de bloqueio, edite o arquivo:
  js/data/filesystem.js
- O Microsoft Excel 98 aceita fórmulas em Português e Inglês:
  =SOMA(A1:A5), =MEDIA(A1:A5), =SE(A1>10; "ALTO"; "OK"), =CONT.SE(...), =MAX(...), =MIN(...), =PROCV(...)`
          }
        }
      },

      Lixeira: {
        type: 'folder',
        name: 'Lixeira',
        modified: '14/10/1999 01:48',
        children: {
          'RASCUNHO_DEMISSAO.txt': {
            type: 'file',
            ext: 'txt',
            name: 'RASCUNHO_DEMISSAO.txt',
            modified: '14/10/1999 01:42',
            originalPath: 'C:\\Documentos',
            content:
`À Diretoria do Instituto São Lucas,

Apresento minha demissão irrevogável. Não posso continuar assinando os laudos
do Projeto Éter sabendo que os valores de "Pagamentos_Externos.xls" foram
desviados para financiar a ampliação clandestina da Câmara 04.

Deixei o código da porta do Subsolo B2 (#4092) ativo apenas até amanhã.
Se algo acontecer comigo, procurem o backup na Lixeira.

— Dr. Henrique Valença`
          },
          'Planilha_Oculta_Backup.xls': {
            type: 'file',
            ext: 'xls',
            name: 'Planilha_Oculta_Backup.xls',
            modified: '14/10/1999 01:45',
            originalPath: 'C:\\Documentos\\Financeiro',
            content: {
              activeSheet: 0,
              sheets: [
                {
                  name: 'Comparativo_Real',
                  colWidths: { A: 185, B: 115, C: 115, D: 115, E: 95 },
                  cells: {
                    A1: { v: 'Rubrica', s: { bold: true, bg: '#8b0000', color: '#ffffff' } },
                    B1: { v: 'Oficial (R$)', s: { bold: true, bg: '#8b0000', color: '#ffffff', align: 'right' } },
                    C1: { v: 'Real (R$)', s: { bold: true, bg: '#8b0000', color: '#ffffff', align: 'right' } },
                    D1: { v: 'Desvio (R$)', s: { bold: true, bg: '#8b0000', color: '#ffffff', align: 'right' } },
                    E1: { v: '% Desvio', s: { bold: true, bg: '#8b0000', color: '#ffffff', align: 'right' } },

                    A2: { v: 'Equipamentos Lab' }, B2: { v: '20000', s: { fmt: 'currency' } }, C2: { v: '26820', s: { fmt: 'currency' } }, D2: { v: '=C2-B2', s: { fmt: 'currency' } }, E2: { v: '=D2/B2', s: { fmt: 'percent' } },
                    A3: { v: 'Isolamento Câmara 04' }, B3: { v: '15000', s: { fmt: 'currency' } }, C3: { v: '39500', s: { fmt: 'currency' } }, D3: { v: '=C3-B3', s: { fmt: 'currency', color: '#8b0000', bold: true } }, E3: { v: '=D3/B3', s: { fmt: 'percent', color: '#8b0000', bold: true } },
                    A4: { v: 'Amostras Externas' }, B4: { v: '12000', s: { fmt: 'currency' } }, C4: { v: '14200', s: { fmt: 'currency' } }, D4: { v: '=C4-B4', s: { fmt: 'currency' } }, E4: { v: '=D4/B4', s: { fmt: 'percent' } },
                    A5: { v: 'Consultoria Fantasma' }, B5: { v: '5000', s: { fmt: 'currency' } }, C5: { v: '64200', s: { fmt: 'currency' } }, D5: { v: '=C5-B5', s: { fmt: 'currency', color: '#8b0000', bold: true } }, E5: { v: '=D5/B5', s: { fmt: 'percent', color: '#8b0000', bold: true } },

                    A6: { v: 'TOTAL DESVIADO', s: { bold: true, bg: '#dfdfdf' } }, B6: { v: '=SOMA(B2:B5)', s: { bold: true, bg: '#dfdfdf', fmt: 'currency' } }, C6: { v: '=SOMA(C2:C5)', s: { bold: true, bg: '#dfdfdf', fmt: 'currency' } }, D6: { v: '=SOMA(D2:D5)', s: { bold: true, bg: '#dfdfdf', fmt: 'currency', color: '#8b0000' } }, E6: { v: '=D6/B6', s: { bold: true, bg: '#dfdfdf', fmt: 'percent' } }
                  }
                }
              ]
            }
          }
        }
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
