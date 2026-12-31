/* ==========================================================================
   RPG OS 98 — Motor de Planilhas Excel (Parser & Avaliador de Fórmulas)
   Suporta PT-BR e EN, separadores ";" e ",", intervalos, referências entre
   abas, referências absolutas ($A$1), detecção de ciclo (#CICLO!) e formatação.
   ========================================================================== */

(function (global) {
  'use strict';

  function colIndexToLetter(index) {
    let n = index;
    let letters = '';
    while (n >= 0) {
      letters = String.fromCharCode((n % 26) + 65) + letters;
      n = Math.floor(n / 26) - 1;
    }
    return letters;
  }

  function letterToColIndex(letters) {
    let idx = 0;
    const up = letters.toUpperCase();
    for (let i = 0; i < up.length; i++) {
      idx = idx * 26 + (up.charCodeAt(i) - 64);
    }
    return idx - 1;
  }

  function parseCellRef(refStr) {
    const clean = refStr.replace(/\$/g, '').toUpperCase();
    const m = /^([A-Z]+)(\d+)$/.exec(clean);
    if (!m) return null;
    return {
      col: letterToColIndex(m[1]),
      row: parseInt(m[2], 10),
      colStr: m[1],
      id: m[1] + m[2]
    };
  }

  function expandRange(startRef, endRef) {
    const a = parseCellRef(startRef);
    const b = parseCellRef(endRef);
    if (!a || !b) return null;
    const minCol = Math.min(a.col, b.col);
    const maxCol = Math.max(a.col, b.col);
    const minRow = Math.min(a.row, b.row);
    const maxRow = Math.max(a.row, b.row);
    const coords = [];
    for (let r = minRow; r <= maxRow; r++) {
      for (let c = minCol; c <= maxCol; c++) {
        coords.push(colIndexToLetter(c) + r);
      }
    }
    return coords;
  }

  function isFormulaError(val) {
    return typeof val === 'string' && /^#[A-Z0-9/_]+[!|?]?$/.test(val);
  }

  function parseNumericLiteral(raw) {
    if (typeof raw === 'number') return raw;
    if (typeof raw !== 'string') return NaN;
    const s = raw.trim();
    if (!s) return NaN;
    // Aceita número padrão "1234.56" ou formato brasileiro "1.234,56" / "12,5%"
    if (/^-?\d+(\.\d+)?$/.test(s)) return Number(s);
    if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) {
      return Number(s.replace(/\./g, '').replace(',', '.'));
    }
    if (/^-?\d+,\d+$/.test(s)) {
      return Number(s.replace(',', '.'));
    }
    if (/^-?\d+([.,]\d+)?%$/.test(s)) {
      return Number(s.slice(0, -1).replace(',', '.')) / 100;
    }
    return NaN;
  }

  function toNumber(val) {
    if (val === '' || val === null || val === undefined) return 0;
    if (typeof val === 'number') return val;
    if (typeof val === 'boolean') return val ? 1 : 0;
    const num = parseNumericLiteral(String(val));
    return Number.isNaN(num) ? NaN : num;
  }

  function toBool(val) {
    if (typeof val === 'boolean') return val;
    if (typeof val === 'number') return val !== 0;
    if (typeof val === 'string') {
      const up = val.trim().toUpperCase();
      if (up === 'VERDADEIRO' || up === 'TRUE') return true;
      if (up === 'FALSO' || up === 'FALSE' || up === '') return false;
      const num = parseNumericLiteral(val);
      if (!Number.isNaN(num)) return num !== 0;
      return true;
    }
    return Boolean(val);
  }

  /* ========================================================================
     Tokenizador de Fórmulas
     ======================================================================== */

  function tokenize(expr) {
    const tokens = [];
    let i = 0;
    const len = expr.length;

    while (i < len) {
      const ch = expr[i];

      if (/\s/.test(ch)) {
        i++;
        continue;
      }

      // String literal "..."
      if (ch === '"') {
        let str = '';
        i++;
        while (i < len) {
          if (expr[i] === '"' && expr[i + 1] === '"') {
            str += '"';
            i += 2;
          } else if (expr[i] === '"') {
            i++;
            break;
          } else {
            str += expr[i++];
          }
        }
        tokens.push({ type: 'STRING', value: str });
        continue;
      }

      // Número
      if (/\d/.test(ch) || (ch === '.' && /\d/.test(expr[i + 1] || ''))) {
        let num = '';
        while (i < len && /[\d.]/.test(expr[i])) {
          num += expr[i++];
        }
        tokens.push({ type: 'NUMBER', value: parseFloat(num) });
        continue;
      }

      // Referência com nome de aba entre aspas simples: 'Minha Aba'!A1 ou 'Minha Aba'!A1:B5
      if (ch === "'") {
        let sheetName = '';
        i++;
        while (i < len && expr[i] !== "'") {
          sheetName += expr[i++];
        }
        if (expr[i] === "'") i++;
        if (expr[i] === '!') {
          i++;
          let ref = '';
          while (i < len && /[A-Za-z0-9$:]/.test(expr[i])) {
            ref += expr[i++];
          }
          tokens.push({ type: 'REF', sheet: sheetName, value: ref });
          continue;
        }
        throw new Error('#REF!');
      }

      // Operadores compostos
      const two = expr.slice(i, i + 2);
      if (two === '<>' || two === '!=' || two === '<=' || two === '>=') {
        tokens.push({ type: 'OP', value: two });
        i += 2;
        continue;
      }

      // Operadores simples e pontuação
      if ('+-*/^=<>()&,;:'.includes(ch)) {
        if (ch === '(') tokens.push({ type: 'LPAREN', value: ch });
        else if (ch === ')') tokens.push({ type: 'RPAREN', value: ch });
        else if (ch === ',' || ch === ';') tokens.push({ type: 'SEP', value: ch });
        else tokens.push({ type: 'OP', value: ch });
        i++;
        continue;
      }

      // Identificadores: funções (CONT.SE, MÉDIA), referências (A1, $C$7, Despesas_Q3!E9), booleanos
      if (/[A-Za-zÀ-ÿ_$]/.test(ch)) {
        let ident = '';
        while (i < len && /[A-Za-zÀ-ÿ0-9_.$]/.test(expr[i])) {
          ident += expr[i++];
        }

        // Referência de aba sem aspas: Despesas_Q3!E9 ou Despesas_Q3!E2:E8
        if (expr[i] === '!') {
          i++;
          let ref = '';
          while (i < len && /[A-Za-z0-9$:]/.test(expr[i])) {
            ref += expr[i++];
          }
          tokens.push({ type: 'REF', sheet: ident, value: ref });
          continue;
        }

        // Intervalo na mesma aba: A1:B5
        if (expr[i] === ':' && /^\$?[A-Za-z]+\$?\d+$/.test(ident)) {
          i++;
          let endRef = '';
          while (i < len && /[A-Za-z0-9$]/.test(expr[i])) {
            endRef += expr[i++];
          }
          tokens.push({ type: 'REF', sheet: null, value: ident + ':' + endRef });
          continue;
        }

        // Chamada de função: NOME(...)
        let lookahead = i;
        while (lookahead < len && /\s/.test(expr[lookahead])) lookahead++;
        if (expr[lookahead] === '(') {
          tokens.push({ type: 'FUNC', value: ident.toUpperCase() });
          continue;
        }

        // Booleanos literais
        const up = ident.toUpperCase();
        if (up === 'VERDADEIRO' || up === 'TRUE') {
          tokens.push({ type: 'BOOL', value: true });
          continue;
        }
        if (up === 'FALSO' || up === 'FALSE') {
          tokens.push({ type: 'BOOL', value: false });
          continue;
        }

        // Referência de célula simples: A1 ou $C$7
        if (/^\$?[A-Za-z]+\$?\d+$/.test(ident)) {
          tokens.push({ type: 'REF', sheet: null, value: ident });
          continue;
        }

        throw new Error('#NOME?');
      }

      throw new Error('#VALOR!');
    }

    return tokens;
  }

  /* ========================================================================
     Avaliador de Funções
     ======================================================================== */

  function flattenArgs(args) {
    const out = [];
    for (let i = 0; i < args.length; i++) {
      const a = args[i];
      if (a && a.__isRange) {
        for (let j = 0; j < a.values.length; j++) out.push(a.values[j]);
      } else {
        out.push(a);
      }
    }
    return out;
  }

  function matchCriteria(cellVal, criteria) {
    if (criteria === null || criteria === undefined) return false;
    const critStr = String(criteria).trim();
    const cmpMatch = /^(>=|<=|<>|!=|>|<|=)(.*)$/.exec(critStr);
    if (cmpMatch) {
      const op = cmpMatch[1];
      const rhsRaw = cmpMatch[2].trim();
      const rhsNum = parseNumericLiteral(rhsRaw);
      const lhsNum = toNumber(cellVal);
      const bothNum = !Number.isNaN(rhsNum) && !Number.isNaN(lhsNum) && cellVal !== '';
      const a = bothNum ? lhsNum : String(cellVal).toLowerCase();
      const b = bothNum ? rhsNum : rhsRaw.toLowerCase();
      if (op === '>') return a > b;
      if (op === '>=') return a >= b;
      if (op === '<') return a < b;
      if (op === '<=') return a <= b;
      if (op === '<>' || op === '!=') return a !== b;
      return a === b;
    }
    const lhsNum = parseNumericLiteral(String(cellVal));
    const rhsNum = parseNumericLiteral(critStr);
    if (!Number.isNaN(lhsNum) && !Number.isNaN(rhsNum) && cellVal !== '') {
      return lhsNum === rhsNum;
    }
    return String(cellVal).trim().toLowerCase() === critStr.toLowerCase();
  }

  function stripAccents(str) {
    return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  function callFunction(rawName, args) {
    const name = stripAccents(rawName.toUpperCase());

    // Propaga erros em argumentos escalares (exceto SE/IF)
    if (name !== 'SE' && name !== 'IF') {
      const flatCheck = flattenArgs(args);
      for (let i = 0; i < flatCheck.length; i++) {
        if (isFormulaError(flatCheck[i])) return flatCheck[i];
      }
    }

    switch (name) {
      case 'SOMA':
      case 'SUM': {
        let sum = 0;
        const vals = flattenArgs(args);
        for (let i = 0; i < vals.length; i++) {
          if (vals[i] === '' || vals[i] === null || vals[i] === undefined) continue;
          const n = parseNumericLiteral(String(vals[i]));
          if (!Number.isNaN(n)) sum += n;
        }
        return sum;
      }

      case 'MEDIA':
      case 'AVERAGE': {
        let sum = 0;
        let count = 0;
        const vals = flattenArgs(args);
        for (let i = 0; i < vals.length; i++) {
          if (vals[i] === '' || vals[i] === null || vals[i] === undefined) continue;
          const n = parseNumericLiteral(String(vals[i]));
          if (!Number.isNaN(n)) {
            sum += n;
            count++;
          }
        }
        if (count === 0) return '#DIV/0!';
        return sum / count;
      }

      case 'MIN':
      case 'MINIMO': {
        const nums = [];
        flattenArgs(args).forEach(function (v) {
          if (v === '' || v === null || v === undefined) return;
          const n = parseNumericLiteral(String(v));
          if (!Number.isNaN(n)) nums.push(n);
        });
        return nums.length ? Math.min.apply(null, nums) : 0;
      }

      case 'MAX':
      case 'MAXIMO': {
        const nums = [];
        flattenArgs(args).forEach(function (v) {
          if (v === '' || v === null || v === undefined) return;
          const n = parseNumericLiteral(String(v));
          if (!Number.isNaN(n)) nums.push(n);
        });
        return nums.length ? Math.max.apply(null, nums) : 0;
      }

      case 'CONT.NUM':
      case 'COUNT': {
        let count = 0;
        flattenArgs(args).forEach(function (v) {
          if (v === '' || v === null || v === undefined) return;
          const n = parseNumericLiteral(String(v));
          if (!Number.isNaN(n)) count++;
        });
        return count;
      }

      case 'CONT.VALORES':
      case 'COUNTA': {
        let count = 0;
        flattenArgs(args).forEach(function (v) {
          if (v !== '' && v !== null && v !== undefined) count++;
        });
        return count;
      }

      case 'CONT.SE':
      case 'COUNTIF': {
        if (args.length < 2) return '#VALOR!';
        const rangeVals = args[0] && args[0].__isRange ? args[0].values : [args[0]];
        const criteria = args[1];
        let count = 0;
        for (let i = 0; i < rangeVals.length; i++) {
          if (matchCriteria(rangeVals[i], criteria)) count++;
        }
        return count;
      }

      case 'SOMASE':
      case 'SUMIF': {
        if (args.length < 2) return '#VALOR!';
        const rangeVals = args[0] && args[0].__isRange ? args[0].values : [args[0]];
        const criteria = args[1];
        const sumVals = args[2]
          ? (args[2].__isRange ? args[2].values : [args[2]])
          : rangeVals;
        let total = 0;
        for (let i = 0; i < rangeVals.length; i++) {
          if (matchCriteria(rangeVals[i], criteria)) {
            const n = parseNumericLiteral(String(sumVals[i]));
            if (!Number.isNaN(n)) total += n;
          }
        }
        return total;
      }

      case 'SE':
      case 'IF': {
        if (args.length < 2) return '#VALOR!';
        if (isFormulaError(args[0])) return args[0];
        const cond = toBool(args[0]);
        return cond ? args[1] : (args.length >= 3 ? args[2] : false);
      }

      case 'E':
      case 'AND': {
        const vals = flattenArgs(args);
        if (!vals.length) return '#VALOR!';
        return vals.every(toBool);
      }

      case 'OU':
      case 'OR': {
        const vals = flattenArgs(args);
        if (!vals.length) return '#VALOR!';
        return vals.some(toBool);
      }

      case 'NAO':
      case 'NOT': {
        if (args.length < 1) return '#VALOR!';
        return !toBool(args[0]);
      }

      case 'ARRED':
      case 'ROUND': {
        const val = toNumber(args[0]);
        const digits = args.length >= 2 ? Math.round(toNumber(args[1])) : 0;
        if (Number.isNaN(val) || Number.isNaN(digits)) return '#VALOR!';
        const factor = Math.pow(10, digits);
        return Math.round(val * factor) / factor;
      }

      case 'ABS': {
        const val = toNumber(args[0]);
        return Number.isNaN(val) ? '#VALOR!' : Math.abs(val);
      }

      case 'RAIZ':
      case 'SQRT': {
        const val = toNumber(args[0]);
        if (Number.isNaN(val) || val < 0) return '#VALOR!';
        return Math.sqrt(val);
      }

      case 'POTENCIA':
      case 'POWER': {
        const base = toNumber(args[0]);
        const exp = toNumber(args[1]);
        if (Number.isNaN(base) || Number.isNaN(exp)) return '#VALOR!';
        return Math.pow(base, exp);
      }

      case 'INT': {
        const val = toNumber(args[0]);
        return Number.isNaN(val) ? '#VALOR!' : Math.floor(val);
      }

      case 'CONCAT':
      case 'CONCATENAR': {
        return flattenArgs(args).map(function (v) { return v === null || v === undefined ? '' : String(v); }).join('');
      }

      case 'MAIUSCULA':
      case 'UPPER':
        return String(args[0] ?? '').toUpperCase();

      case 'MINUSCULA':
      case 'LOWER':
        return String(args[0] ?? '').toLowerCase();

      case 'NUM.CARACT':
      case 'LEN':
        return String(args[0] ?? '').length;

      case 'PROCV':
      case 'VLOOKUP': {
        if (args.length < 3 || !args[1] || !args[1].__isRange || !args[1].matrix) return '#VALOR!';
        const lookup = args[0];
        const matrix = args[1].matrix;
        const colIdx = Math.floor(toNumber(args[2])) - 1;
        if (Number.isNaN(colIdx) || colIdx < 0) return '#REF!';
        for (let r = 0; r < matrix.length; r++) {
          const row = matrix[r];
          if (colIdx >= row.length) return '#REF!';
          if (String(row[0]).trim().toLowerCase() === String(lookup).trim().toLowerCase()) {
            return row[colIdx];
          }
        }
        return '#N/D';
      }

      case 'HOJE':
      case 'TODAY': {
        const cfg = (global.RetroOS && global.RetroOS.OS_CONFIG) || {};
        return cfg.rpgDate || '14/10/1999';
      }

      default:
        return '#NOME?';
    }
  }

  /* ========================================================================
     Parser Recursivo Descendente
     ======================================================================== */

  function evaluateFormulaString(formulaStr, sheetIndex, resolveCell, resolveRange) {
    const body = formulaStr.slice(1).trim();
    if (!body) return '';

    let tokens;
    try {
      tokens = tokenize(body);
    } catch (err) {
      return isFormulaError(err.message) ? err.message : '#VALOR!';
    }

    let pos = 0;

    function peek() {
      return tokens[pos] || null;
    }

    function consume() {
      return tokens[pos++];
    }

    function parseExpression() {
      return parseComparison();
    }

    function parseComparison() {
      let left = parseConcat();
      while (peek() && peek().type === 'OP' && ['=', '<>', '!=', '<', '<=', '>', '>='].includes(peek().value)) {
        const op = consume().value;
        const right = parseConcat();
        if (isFormulaError(left)) return left;
        if (isFormulaError(right)) return right;
        const lNum = parseNumericLiteral(String(left));
        const rNum = parseNumericLiteral(String(right));
        const bothNum = left !== '' && right !== '' && !Number.isNaN(lNum) && !Number.isNaN(rNum);
        const a = bothNum ? lNum : String(left).toLowerCase();
        const b = bothNum ? rNum : String(right).toLowerCase();
        if (op === '=') left = a === b;
        else if (op === '<>' || op === '!=') left = a !== b;
        else if (op === '<') left = a < b;
        else if (op === '<=') left = a <= b;
        else if (op === '>') left = a > b;
        else if (op === '>=') left = a >= b;
      }
      return left;
    }

    function parseConcat() {
      let left = parseAddSub();
      while (peek() && peek().type === 'OP' && peek().value === '&') {
        consume();
        const right = parseAddSub();
        if (isFormulaError(left)) return left;
        if (isFormulaError(right)) return right;
        left = String(left ?? '') + String(right ?? '');
      }
      return left;
    }

    function parseAddSub() {
      let left = parseMulDiv();
      while (peek() && peek().type === 'OP' && (peek().value === '+' || peek().value === '-')) {
        const op = consume().value;
        const right = parseMulDiv();
        if (isFormulaError(left)) return left;
        if (isFormulaError(right)) return right;
        const a = toNumber(left);
        const b = toNumber(right);
        if (Number.isNaN(a) || Number.isNaN(b)) return '#VALOR!';
        left = op === '+' ? a + b : a - b;
      }
      return left;
    }

    function parseMulDiv() {
      let left = parsePower();
      while (peek() && peek().type === 'OP' && (peek().value === '*' || peek().value === '/')) {
        const op = consume().value;
        const right = parsePower();
        if (isFormulaError(left)) return left;
        if (isFormulaError(right)) return right;
        const a = toNumber(left);
        const b = toNumber(right);
        if (Number.isNaN(a) || Number.isNaN(b)) return '#VALOR!';
        if (op === '/') {
          if (b === 0) return '#DIV/0!';
          left = a / b;
        } else {
          left = a * b;
        }
      }
      return left;
    }

    function parsePower() {
      let left = parseUnary();
      if (peek() && peek().type === 'OP' && peek().value === '^') {
        consume();
        const right = parsePower();
        if (isFormulaError(left)) return left;
        if (isFormulaError(right)) return right;
        const a = toNumber(left);
        const b = toNumber(right);
        if (Number.isNaN(a) || Number.isNaN(b)) return '#VALOR!';
        left = Math.pow(a, b);
      }
      return left;
    }

    function parseUnary() {
      if (peek() && peek().type === 'OP' && (peek().value === '+' || peek().value === '-')) {
        const op = consume().value;
        const val = parseUnary();
        if (isFormulaError(val)) return val;
        const n = toNumber(val);
        if (Number.isNaN(n)) return '#VALOR!';
        return op === '-' ? -n : n;
      }
      return parsePrimary();
    }

    function parsePrimary() {
      const tok = peek();
      if (!tok) return '#VALOR!';

      if (tok.type === 'NUMBER' || tok.type === 'STRING' || tok.type === 'BOOL') {
        consume();
        return tok.value;
      }

      if (tok.type === 'LPAREN') {
        consume();
        const val = parseExpression();
        if (!peek() || peek().type !== 'RPAREN') return '#VALOR!';
        consume();
        return val;
      }

      if (tok.type === 'FUNC') {
        const fnName = consume().value;
        if (!peek() || peek().type !== 'LPAREN') return '#VALOR!';
        consume(); // '('
        const args = [];
        if (peek() && peek().type !== 'RPAREN') {
          while (true) {
            args.push(parseExpression());
            if (peek() && peek().type === 'SEP') {
              consume();
              continue;
            }
            break;
          }
        }
        if (!peek() || peek().type !== 'RPAREN') return '#VALOR!';
        consume(); // ')'
        return callFunction(fnName, args);
      }

      if (tok.type === 'REF') {
        consume();
        if (tok.value.includes(':')) {
          return resolveRange(tok.sheet, tok.value, sheetIndex);
        }
        return resolveCell(tok.sheet, tok.value, sheetIndex);
      }

      return '#VALOR!';
    }

    const result = parseExpression();
    if (pos < tokens.length) return '#VALOR!';
    return result;
  }

  /* ========================================================================
     Avaliação Completa de Pasta de Trabalho (Workbook)
     ======================================================================== */

  function evaluateWorkbook(workbook) {
    const sheets = (workbook && workbook.sheets) || [];
    const cache = sheets.map(function () { return {}; });
    const visiting = new Set();

    function findSheetIdx(sheetName, defaultIdx) {
      if (!sheetName) return defaultIdx;
      const target = sheetName.trim().toLowerCase();
      for (let i = 0; i < sheets.length; i++) {
        if ((sheets[i].name || '').toLowerCase() === target) return i;
      }
      return -1;
    }

    function evalCell(sIdx, cellId) {
      const sheet = sheets[sIdx];
      if (!sheet) return '#REF!';
      const parsed = parseCellRef(cellId);
      if (!parsed) return '#REF!';
      const normId = parsed.id;
      const key = `${sIdx}!${normId}`;

      if (Object.prototype.hasOwnProperty.call(cache[sIdx], normId)) {
        return cache[sIdx][normId];
      }
      if (visiting.has(key)) {
        return '#CICLO!';
      }

      const cellObj = sheet.cells && sheet.cells[normId];
      if (!cellObj || cellObj.v === undefined || cellObj.v === null || cellObj.v === '') {
        cache[sIdx][normId] = '';
        return '';
      }

      const raw = String(cellObj.v);
      if (!raw.startsWith('=')) {
        const num = parseNumericLiteral(raw);
        const val = !Number.isNaN(num) && !/^0\d+$/.test(raw.trim()) ? num : raw;
        cache[sIdx][normId] = val;
        return val;
      }

      visiting.add(key);
      const val = evaluateFormulaString(
        raw,
        sIdx,
        function resolveCell(sheetName, ref, currIdx) {
          const targetIdx = findSheetIdx(sheetName, currIdx);
          if (targetIdx < 0) return '#REF!';
          return evalCell(targetIdx, ref);
        },
        function resolveRange(sheetName, rangeStr, currIdx) {
          const targetIdx = findSheetIdx(sheetName, currIdx);
          if (targetIdx < 0) return '#REF!';
          const parts = rangeStr.split(':');
          const a = parseCellRef(parts[0]);
          const b = parseCellRef(parts[1]);
          if (!a || !b) return '#REF!';
          const minCol = Math.min(a.col, b.col);
          const maxCol = Math.max(a.col, b.col);
          const minRow = Math.min(a.row, b.row);
          const maxRow = Math.max(a.row, b.row);
          const values = [];
          const matrix = [];
          for (let r = minRow; r <= maxRow; r++) {
            const rowArr = [];
            for (let c = minCol; c <= maxCol; c++) {
              const v = evalCell(targetIdx, colIndexToLetter(c) + r);
              values.push(v);
              rowArr.push(v);
            }
            matrix.push(rowArr);
          }
          return { __isRange: true, values: values, matrix: matrix };
        }
      );
      visiting.delete(key);

      cache[sIdx][normId] = val;
      return val;
    }

    for (let s = 0; s < sheets.length; s++) {
      const cells = sheets[s].cells || {};
      const keys = Object.keys(cells);
      for (let k = 0; k < keys.length; k++) {
        evalCell(s, keys[k]);
      }
    }

    return cache;
  }

  /* ========================================================================
     Formatação de Exibição & Helpers
     ======================================================================== */

  function formatNumberPTBR(num, decimals) {
    const fixed = Number(num).toFixed(decimals);
    const parts = fixed.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return parts.length > 1 ? parts[0] + ',' + parts[1] : parts[0];
  }

  function formatCellValue(value, style) {
    if (value === null || value === undefined || value === '') return '';
    if (typeof value === 'boolean') return value ? 'VERDADEIRO' : 'FALSO';
    if (isFormulaError(value)) return value;

    const fmt = (style && style.fmt) || 'general';
    const decimals = style && typeof style.decimals === 'number' ? style.decimals : 2;

    if (typeof value === 'number' && Number.isFinite(value)) {
      if (fmt === 'currency') {
        const sign = value < 0 ? '-' : '';
        return `${sign}R$ ${formatNumberPTBR(Math.abs(value), decimals)}`;
      }
      if (fmt === 'percent') {
        const pctDec = style && typeof style.decimals === 'number' ? style.decimals : 1;
        return `${formatNumberPTBR(value * 100, pctDec)}%`;
      }
      if (fmt === 'number') {
        return formatNumberPTBR(value, decimals);
      }
      // Geral
      if (Number.isInteger(value)) return String(value);
      return String(Math.round(value * 10000) / 10000).replace('.', ',');
    }

    return String(value);
  }

  function createEmptyWorkbook(sheetName) {
    return {
      activeSheet: 0,
      sheets: [
        {
          name: sheetName || 'Plan1',
          colWidths: {},
          cells: {}
        }
      ]
    };
  }

  function exportSheetToCSV(sheet, evalSheetMap) {
    let maxRow = 1;
    let maxCol = 0;
    const keys = Object.keys((sheet && sheet.cells) || {});
    keys.forEach(function (k) {
      const p = parseCellRef(k);
      if (p) {
        if (p.row > maxRow) maxRow = p.row;
        if (p.col > maxCol) maxCol = p.col;
      }
    });

    const lines = [];
    for (let r = 1; r <= maxRow; r++) {
      const cols = [];
      for (let c = 0; c <= maxCol; c++) {
        const id = colIndexToLetter(c) + r;
        const cell = sheet.cells && sheet.cells[id];
        const val = evalSheetMap && Object.prototype.hasOwnProperty.call(evalSheetMap, id)
          ? evalSheetMap[id]
          : (cell ? cell.v : '');
        const text = formatCellValue(val, cell && cell.s).replace(/"/g, '""');
        cols.push(text.includes(';') || text.includes('"') || text.includes('\n') ? `"${text}"` : text);
      }
      lines.push(cols.join(';'));
    }
    return lines.join('\r\n');
  }

  const ExcelEngine = {
    colIndexToLetter: colIndexToLetter,
    letterToColIndex: letterToColIndex,
    parseCellRef: parseCellRef,
    expandRange: expandRange,
    isFormulaError: isFormulaError,
    evaluateWorkbook: evaluateWorkbook,
    formatCellValue: formatCellValue,
    createEmptyWorkbook: createEmptyWorkbook,
    exportSheetToCSV: exportSheetToCSV
  };

  if (typeof global !== 'undefined') {
    global.RetroOS = global.RetroOS || {};
    global.RetroOS.ExcelEngine = ExcelEngine;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = ExcelEngine;
  }
})(typeof window !== 'undefined' ? window : globalThis);
