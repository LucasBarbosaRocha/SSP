/*
  Demo page for the SSP. ssp.js computes every diagonal walk up front; this
  file turns them into events (one walk, one length check, the result) and
  plays them.
*/
(function () {
  'use strict';

  var SVGNS = 'http://www.w3.org/2000/svg';
  var $ = function (id) { return document.getElementById(id); };

  // ---------------------------------------------------------------- i18n
  var PT_STATIC = {
    'back': '← Lucas B. C. Rocha',
    'code': 'Código-fonte',
    'paper': 'Artigo',
    'eyebrow': 'Pesquisa de mestrado · UFMS · demonstração interativa',
    'title': 'Encontrando as subcadeias que só um conjunto tem',
    'lede': 'Dadas uma sequência <code>s</code> do conjunto A, um conjunto B de sequências e um inteiro <code>k</code>, encontrar, para cada posição <code>i</code> de <code>s</code>, a menor subcadeia que começa em <code>i</code> e tem pelo menos <code>k</code> diferenças (distância de Hamming) de toda subcadeia de B com o mesmo comprimento. Esta página executa, passo a passo, o algoritmo exato da dissertação, portado do C++ de <code>Exato/</code>.',
    'h-input': 'Entrada',
    'preset': 'Exemplo',
    'f-b': 'Conjunto B <small>(FASTA ou uma sequência por linha)</small>',
    'f-s': 'Sequência <code>s</code> do conjunto A',
    'f-k': 'Diferenças <code>k</code>',
    'run': 'Executar',
    'play': 'Executar',
    'step': 'Passo',
    'skip': 'Pular etapa',
    'restart': 'Recomeçar',
    'speed': 'Velocidade',
    'st-compare': 'Comparar s com B',
    'st-check': 'Validar comprimentos',
    'st-done': 'Resultado',
    'h-cmp': 'Caminhada na diagonal',
    'lg-match': 'base igual',
    'lg-mis': 'diferença',
    'lg-out': 'acabou antes de k diferenças',
    'h-term': 'Terminal',
    'h-mx': 'Comprimentos das caminhadas',
    'mx-meta': 'uma coluna por posição <code>i</code> de <code>s</code>, uma linha por posição <code>j</code> de cada sequência de B',
    'lg-len': 'comprimento da caminhada',
    'lg-out2': 'acabou: precisa de janela maior',
    'lg-max': 'maior da coluna até agora',
    'how-sum': 'Por que a maior caminhada é a resposta',
    'how-body': '<p>Coloque <code>s[i]</code> sob <code>t[j]</code> e caminhe até aparecerem <code>k</code> diferenças. Se isso acontece depois de <code>L</code> bases, toda janela de <code>s</code> que começa em <code>i</code> com comprimento pelo menos <code>L</code> tem <code>k</code> ou mais diferenças da janela de <code>t</code> que começa em <code>j</code>, e qualquer janela menor tem menos.</p><p>Uma janela que começa em <code>i</code> só é específica se vencer <em>todo</em> início <code>j</code> de toda sequência de B, então seu comprimento mínimo é o <b>maior</b> <code>L</code> da coluna. Quando a caminhada chega antes ao fim de <code>s</code> ou de <code>t</code>, a janela precisa ser maior do que cabe; no fim, comprimentos que não cabem em <code>s</code> ou em <code>t</code> viram <code>-1</code>.</p><p>Esta é a versão cúbica (<code>khammingDiference1</code>). A versão quadrática (<code>khammingDiference2</code>, baseada no algoritmo de Maass) devolve o mesmo vetor <code>r</code> reaproveitando as maiores extensões comuns ao longo de cada diagonal.</p>',
    'h-res': 'Vetor r e subcadeias específicas',
    'foot': 'Da dissertação de mestrado sobre o Problema da Seleção das Subcadeias Específicas, Lucas Barbosa Carinhanha Rocha, UFMS/FACOM, 2020, com orientação de Francisco Eloi Soares de Araujo e coorientação de Said Sadique Adi, com Marco Aurelio Stefanes. Esta página roda só no seu navegador; a implementação de referência é o código C++ do repositório.'
  };

  var TEXT = {
    en: {
      docTitle: 'SSP · Specific Substring Problem',
      toggle: 'PT', toggleLang: 'pt-BR', toggleLabel: 'Ver em português',
      play: 'Play', pause: 'Pause', replay: 'Replay',
      idle: 'Press <b>Play</b> to watch the exact algorithm run, or <b>Step</b> to go one walk at a time.',
      capWalk: '<code>s[{i}]</code> under <code>{t}[{j}]</code>: {k} difference(s) after <code>{len}</code> base(s). {upd}',
      capWalkOut: '<code>s[{i}]</code> under <code>{t}[{j}]</code>: the walk ran out after <code>{len}</code> bases with fewer than {k} difference(s), so the window must be longer: <code>{need}</code>. {upd}',
      updUp: 'Column {i} goes from {a} to <code>{b}</code>.',
      updKeep: 'Column {i} stays at {a}.',
      capOk: 'Position {i}: length <code>{r}</code> fits in <code>s</code> and in B, so <code>r[{i}] = {r}</code>.',
      capNo: 'Position {i}: length {r} does not fit (only {left} base(s) left in <code>s</code>, sequences of B have {lenB}), so <code>r[{i}] = -1</code>.',
      capDone: '{n} of {m} positions have a specific substring. Click a bar or a substring to highlight it.',
      capNone: 'No position of <code>s</code> has a specific substring for this <code>k</code>.',
      cmpMeta: '{t} · j = {j}',
      sum: 'window length <b>{len}</b>',
      sumOut: 'ran out after {len} → needs <b>{need}</b>',
      lblS: 's',
      stLenS: '|s|', stB: 'sequences in B', stBases: 'bases in B', stK: 'k',
      stWalks: 'walks done', stSpec: 'specific positions',
      rawRow: 'max', finalRow: 'r',
      tComment: '# same r as khammingDiference1, the cubic version animated here',
      noSubs: 'No specific substring.',
      errB: 'Give at least one sequence in set B.',
      errS: 'The sequence s must have between 1 and {max} letters.',
      errK: 'k must be between 1 and 8.',
      errSize: 'This input is too big for the demo ({n} walks, limit {max}). Use shorter sequences.',
      custom: 'Custom (edit the fields)'
    },
    pt: {
      docTitle: 'SSP · Problema da Seleção das Subcadeias Específicas',
      toggle: 'EN', toggleLang: 'en', toggleLabel: 'View in English',
      play: 'Executar', pause: 'Pausar', replay: 'Repetir',
      idle: 'Aperte <b>Executar</b> para ver o algoritmo exato rodar, ou <b>Passo</b> para avançar uma caminhada por vez.',
      capWalk: '<code>s[{i}]</code> sob <code>{t}[{j}]</code>: {k} diferença(s) depois de <code>{len}</code> base(s). {upd}',
      capWalkOut: '<code>s[{i}]</code> sob <code>{t}[{j}]</code>: a caminhada acabou depois de <code>{len}</code> bases com menos de {k} diferença(s), então a janela precisa ser maior: <code>{need}</code>. {upd}',
      updUp: 'A coluna {i} passa de {a} para <code>{b}</code>.',
      updKeep: 'A coluna {i} continua em {a}.',
      capOk: 'Posição {i}: o comprimento <code>{r}</code> cabe em <code>s</code> e em B, então <code>r[{i}] = {r}</code>.',
      capNo: 'Posição {i}: o comprimento {r} não cabe (só restam {left} base(s) em <code>s</code>, as sequências de B têm {lenB}), então <code>r[{i}] = -1</code>.',
      capDone: '{n} de {m} posições têm subcadeia específica. Clique numa barra ou numa subcadeia para destacá-la.',
      capNone: 'Nenhuma posição de <code>s</code> tem subcadeia específica para este <code>k</code>.',
      cmpMeta: '{t} · j = {j}',
      sum: 'comprimento da janela <b>{len}</b>',
      sumOut: 'acabou depois de {len} → precisa de <b>{need}</b>',
      lblS: 's',
      stLenS: '|s|', stB: 'sequências em B', stBases: 'bases em B', stK: 'k',
      stWalks: 'caminhadas feitas', stSpec: 'posições específicas',
      rawRow: 'máx', finalRow: 'r',
      tComment: '# mesmo r do khammingDiference1, a versão cúbica animada aqui',
      noSubs: 'Nenhuma subcadeia específica.',
      errB: 'Informe ao menos uma sequência no conjunto B.',
      errS: 'A sequência s deve ter entre 1 e {max} letras.',
      errK: 'k deve estar entre 1 e 8.',
      errSize: 'Entrada grande demais para a demonstração ({n} caminhadas, limite {max}). Use sequências menores.',
      custom: 'Personalizado (edite os campos)'
    }
  };

  var PRESETS = [
    { s: 'TGAGCATAA', b: '>t\nTGCTCTGGC', k: 1, en: 'README example, k = 1', pt: 'Exemplo do README, k = 1' },
    { s: 'TGAGCATAA', b: '>t\nTGCTCTGGC', k: 2, en: 'Same sequences, k = 2', pt: 'Mesmas sequências, k = 2' },
    { s: 'TGAGCATAA', b: '>t1\nTGCTCTGGC\n>t2\nGAGCTTACA', k: 1, en: 'Two sequences in B, k = 1', pt: 'Duas sequências em B, k = 1' },
    { s: 'GCCGACTTAGCTCAGTAGGTAGAG', b: '>t1\nAGTGGCACACTGAATTTGGCCACC\n>t2\nTTGCAGCTCAGTAGGTTGACAGCT', k: 1, en: 'A region shared with B, k = 1', pt: 'Uma região em comum com B, k = 1' }
  ];
  var MAX_SEQ = 40;
  var MAX_WALKS = 4000;

  var lang = 'en';
  var staticNodes = Array.prototype.slice.call(document.querySelectorAll('[data-i18n]'));
  var staticEn = staticNodes.map(function (el) { return el.innerHTML; });

  function esc(x) {
    return String(x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }
  // {name} placeholders are escaped, except the ones listed in raw (already markup)
  function t(key, vars, raw) {
    var s = TEXT[lang][key];
    return s.replace(/\{(\w+)\}/g, function (_, k) {
      if (!vars || !(k in vars)) return '';
      return raw && raw.indexOf(k) !== -1 ? vars[k] : esc(vars[k]);
    });
  }

  // ---------------------------------------------------------------- state
  var R = null, res = null;
  var events = [], idx = 0, playing = false, acc = 0, lastTs = 0;
  var caption = null, termLines = [];
  var walksDone = 0, specCount = null;
  var SPEEDS = [0.25, 0.5, 0.75, 1, 2, 4, 10];
  var STAGES = ['compare', 'check', 'done'];
  var view = {};

  function el(tag, attrs, parent) {
    var e = document.createElementNS(SVGNS, tag);
    if (attrs) for (var a in attrs) e.setAttribute(a, attrs[a]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function cssVar(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }
  function hexToRgb(h) {
    h = h.replace('#', '');
    if (h.length === 3) h = h.split('').map(function (c) { return c + c; }).join('');
    var n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function mix(a, b, f) {
    var c = [0, 1, 2].map(function (i) { return Math.round(a[i] + (b[i] - a[i]) * f); });
    return { css: 'rgb(' + c.join(',') + ')', lum: (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255 };
  }
  function tName(b) { return R.B[b].name.split(/\s+/)[0] || ('t' + (b + 1)); }
  function need(st) { return st.complete ? st.len : st.len + 1; }

  // ---------------------------------------------------------------- walk strip
  function drawStrip(st, animate) {
    var box = $('strip');
    box.textContent = '';
    var s = R.s, v = R.B[st.b].seq;
    var off = st.i - st.j;                       // where t[0] sits relative to s[0]
    var minC = Math.min(0, off), maxC = Math.max(s.length, off + v.length);
    var mis = {};
    st.mism.forEach(function (h) { mis[h] = true; });
    var delay = animate ? Math.min(90, 900 / Math.max(st.len, 1)) : 0;

    function row(label, cls) {
      var r = document.createElement('div'); r.className = 'row ' + (cls || '');
      var l = document.createElement('span'); l.className = 'lab'; l.textContent = label; r.appendChild(l);
      var cells = document.createElement('div'); cells.className = 'cells'; r.appendChild(cells);
      box.appendChild(r);
      return cells;
    }
    function cell(parent, text, cls, h) {
      var c = document.createElement('span');
      c.className = cls;
      c.textContent = text;
      if (h !== undefined && delay) c.style.animationDelay = (h * delay) + 'ms';
      parent.appendChild(c);
    }

    var idxRow = row('', 'marks');
    var sRow = row(TEXT[lang].lblS);
    var mRow = row('', 'marks');
    var tRow = row(tName(st.b));
    var tIdx = row('', 'marks');
    for (var c = minC; c < maxC; c++) {
      var inS = c >= 0 && c < s.length, tj = c - off, inT = tj >= 0 && tj < v.length;
      var h = c - st.i, walked = h >= 0 && h < st.len;
      var kind = walked ? (mis[h] ? 'x' : (st.complete ? 'm' : 'o')) : '';
      cell(idxRow, inS ? String(c + 1) : '', 'idx');
      cell(sRow, inS ? s.charAt(c) : '', 'ch' + (inS ? ' on' : '') + (kind ? ' ' + kind : '') + (c === st.i ? ' start' : ''), walked ? h : undefined);
      cell(mRow, walked && mis[h] ? '✕' : '', 'ch' + (walked && mis[h] ? ' mk' : ''), walked ? h : undefined);
      cell(tRow, inT ? v.charAt(tj) : '', 'ch' + (inT ? ' on' : '') + (kind ? ' ' + kind : '') + (tj === st.j ? ' start' : ''), walked ? h : undefined);
      cell(tIdx, inT ? String(tj + 1) : '', 'idx');
    }
    var sum = document.createElement('p');
    sum.className = 'summary';
    sum.innerHTML = st.complete ? t('sum', { len: st.len }) : t('sumOut', { len: st.len, need: st.len + 1 });
    box.appendChild(sum);
    // keep the start of the walk in view when s or t is wider than the panel
    var wrap = box.parentNode, start = box.querySelector('.ch.start');
    if (start && wrap.scrollWidth > wrap.clientWidth) {
      var dx = start.getBoundingClientRect().left - wrap.getBoundingClientRect().left;
      wrap.scrollLeft += dx - wrap.clientWidth / 3;
    }
    $('cmp-meta').textContent = TEXT[lang].cmpMeta.replace('{t}', tName(st.b)).replace('{j}', st.j + 1);
    view.lastStep = st;
  }

  // ---------------------------------------------------------------- matrix
  function drawMatrix() {
    var svg = $('mx');
    svg.textContent = '';
    var n = R.s.length;
    var rowsTotal = R.B.reduce(function (a, b) { return a + b.seq.length; }, 0);
    var avail = Math.max($('mx-wrap').clientWidth, 320);
    var c = Math.max(16, Math.min(40, Math.floor((avail - 90) / n)));
    var ch = Math.max(14, Math.min(24, c - 6));
    var left = 78, top = 34, gap = 8;
    var bodyH = rowsTotal * ch + (R.B.length - 1) * gap;
    var W = left + n * c + 6, H = top + bodyH + 14 + 2 * (c + 2) + 4;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.setAttribute('width', W);
    svg.setAttribute('height', H);

    var colX = function (i) { return left + i * c; };
    var heads = [];
    for (var i = 0; i < n; i++) {
      var ix = el('text', { 'class': 'idx', x: colX(i) + c / 2, y: 8 }, svg); ix.textContent = i + 1;
      var hd = el('text', { 'class': 'head', x: colX(i) + c / 2, y: 22 }, svg); hd.textContent = R.s.charAt(i);
      heads.push(hd);
    }

    var cells = {}, rowY = {}, rlabs = {};
    var y = top;
    R.B.forEach(function (bseq, b) {
      if (b > 0) {
        el('line', { 'class': 'sep', x1: 4, x2: W - 4, y1: y + gap / 2 - 0.5, y2: y + gap / 2 - 0.5 }, svg);
        y += gap;
      }
      var g = el('text', { 'class': 'grp', x: 4, y: y + ch / 2 }, svg); g.textContent = tName(b);
      for (var j = 0; j < bseq.seq.length; j++) {
        rowY[b + ':' + j] = y;
        var rl = el('text', { 'class': 'rlab', x: left - 6, y: y + ch / 2 }, svg);
        rl.textContent = (j + 1) + ' ' + bseq.seq.charAt(j);
        rlabs[b + ':' + j] = rl;
        for (var ii = 0; ii < n; ii++) {
          cells[b + ':' + ii + ':' + j] = el('rect', { 'class': 'cell', x: colX(ii) + 0.5, y: y + 0.5, width: c - 1, height: ch - 1, rx: 2 }, svg);
        }
        y += ch;
      }
    });
    var gVals = el('g', null, svg);
    var cursor = el('rect', { 'class': 'cursor', width: c, height: ch, rx: 3, visibility: 'hidden' }, svg);
    var maxBoxes = [];
    for (i = 0; i < n; i++) maxBoxes.push(el('rect', { 'class': 'maxbox', width: c - 1, height: ch - 1, visibility: 'hidden' }, svg));

    y += 14;
    var rawY = y, finY = y + c + 2;
    var rawLab = el('text', { 'class': 'rlab', x: left - 6, y: rawY + c / 2 }, svg);
    var finLab = el('text', { 'class': 'rlab', x: left - 6, y: finY + c / 2 }, svg);
    var raw = [], fin = [];
    for (i = 0; i < n; i++) {
      var r1 = el('rect', { 'class': 'rcell', x: colX(i) + 1, y: rawY, width: c - 2, height: c, rx: 3 }, svg);
      var t1 = el('text', { 'class': 'rval', x: colX(i) + c / 2, y: rawY + c / 2 }, svg); t1.textContent = R.k;
      var r2 = el('rect', { 'class': 'rcell', x: colX(i) + 1, y: finY, width: c - 2, height: c, rx: 3 }, svg);
      var t2 = el('text', { 'class': 'rval', x: colX(i) + c / 2, y: finY + c / 2 }, svg);
      raw.push({ rect: r1, txt: t1 }); fin.push({ rect: r2, txt: t2 });
    }
    var maxNeed = 1;
    res.steps.forEach(function (st) { maxNeed = Math.max(maxNeed, need(st)); });
    view.mx = { c: c, ch: ch, cells: cells, rowY: rowY, rlabs: rlabs, heads: heads, gVals: gVals, cursor: cursor,
      maxBoxes: maxBoxes, raw: raw, fin: fin, rawLab: rawLab, finLab: finLab, colX: colX, maxNeed: maxNeed,
      filled: [], curHead: -1, curRow: null, lastFlash: null };
    labelFooter();
  }

  function labelFooter() {
    if (!view.mx) return;
    view.mx.rawLab.textContent = TEXT[lang].rawRow;
    view.mx.finLab.textContent = TEXT[lang].finalRow;
  }

  function paintCell(rec) {
    var v = view.mx, st = rec.st;
    var rect = v.cells[st.b + ':' + st.i + ':' + st.j];
    if (st.complete) {
      var col = mix(hexToRgb(cssVar('--ramp-0')), hexToRgb(cssVar('--ramp-1')), Math.min(1, need(st) / v.maxNeed));
      rect.style.fill = col.css;
      rect.style.stroke = 'transparent';
      if (rec.txt) rec.txt.style.fill = col.lum > 0.55 ? '#1d211e' : '#ffffff';
    } else {
      rect.setAttribute('class', 'cell out');
      if (rec.txt) rec.txt.style.fill = '';
    }
  }
  function recolor() { if (view.mx) view.mx.filled.forEach(paintCell); }

  // ---------------------------------------------------------------- result bars
  function drawBars() {
    var svg = $('bars');
    svg.textContent = '';
    var n = R.s.length, r = res.r;
    var c = Math.max(18, Math.min(30, Math.floor((Math.max($('bars').parentNode.clientWidth, 320) - 20) / n)));
    var maxR = Math.max.apply(null, r.concat([1]));
    var barH = 110, top = 18, left = 8;
    var W = left + n * c + 8, H = top + barH + 50;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.setAttribute('width', W);
    svg.setAttribute('height', H);
    var base = top + barH;
    var span = el('rect', { 'class': 'span', y: base + 4, height: 24, rx: 4, visibility: 'hidden' }, svg);
    el('line', { 'class': 'axis', x1: left, x2: left + n * c, y1: base + 0.5, y2: base + 0.5 }, svg);
    var bars = [];
    for (var i = 0; i < n; i++) {
      var g = el('g', { 'class': 'col', tabindex: r[i] > 0 ? '0' : '-1' }, svg);
      var h = r[i] > 0 ? Math.max(3, (r[i] / maxR) * (barH - 14)) : 3;
      var b = el('rect', { 'class': 'bar' + (r[i] > 0 ? '' : ' none'), x: left + i * c + 3, y: base - h, width: c - 6, height: h, rx: 2 }, g);
      var bv = el('text', { 'class': 'bv', x: left + i * c + c / 2, y: base - h - 4 }, g); bv.textContent = r[i];
      var sc = el('text', { 'class': 'sc', x: left + i * c + c / 2, y: base + 20 }, g); sc.textContent = R.s.charAt(i);
      var si = el('text', { 'class': 'si', x: left + i * c + c / 2, y: base + 40 }, g); si.textContent = i + 1;
      el('rect', { x: left + i * c, y: top, width: c, height: H - top, fill: 'transparent' }, g);
      (function (i) {
        g.addEventListener('click', function () { select(i); });
        g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(i); } });
      })(i);
      bars.push(b);
    }
    view.bars = { bars: bars, span: span, c: c, left: left, sel: -1 };
  }

  function select(i) {
    var B = view.bars;
    if (!B || res.r[i] <= 0) return;
    B.bars.forEach(function (b, x) { b.classList.toggle('sel', x === i); });
    B.span.setAttribute('x', B.left + i * B.c + 1);
    B.span.setAttribute('width', res.r[i] * B.c - 2);
    B.span.setAttribute('visibility', 'visible');
    B.sel = i;
    document.querySelectorAll('#subs button').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(+btn.dataset.i === i));
    });
  }

  function renderSubs() {
    var ul = $('subs');
    ul.textContent = '';
    var any = false;
    res.r.forEach(function (len, i) {
      if (len <= 0) return;
      any = true;
      var li = document.createElement('li');
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.i = i;
      btn.setAttribute('aria-pressed', 'false');
      btn.style.animationDelay = (i * 40) + 'ms';
      var pos = document.createElement('span'); pos.textContent = (i + 1) + ':';
      btn.appendChild(pos);
      btn.appendChild(document.createTextNode(R.s.substr(i, len)));
      btn.addEventListener('click', function () { select(i); });
      li.appendChild(btn);
      ul.appendChild(li);
    });
    if (!any) {
      var p = document.createElement('li'); p.className = 'empty'; p.textContent = TEXT[lang].noSubs; ul.appendChild(p);
    }
  }

  // ---------------------------------------------------------------- terminal, stats, caption
  function renderTerminal() {
    var html = termLines.map(function (l) {
      var text = l.key ? t(l.key, l.vars) : esc(l.text);
      if (l.cls === 'cmd') return '<span class="prompt">$</span> ' + text;
      return '<span class="' + l.cls + '">' + text + '</span>';
    }).join('\n');
    var term = $('terminal');
    term.innerHTML = html + (html ? '\n' : '') + '<span class="prompt">$</span> <span class="cursor"></span>';
    term.scrollTop = term.scrollHeight;
  }
  function term(line) { termLines.push(line); renderTerminal(); }

  function renderStats() {
    var T = TEXT[lang];
    var bases = R.B.reduce(function (a, b) { return a + b.seq.length; }, 0);
    var items = [
      [T.stLenS, R.s.length], [T.stK, R.k],
      [T.stB, R.B.length], [T.stBases, bases],
      [T.stWalks, walksDone + ' / ' + res.steps.length], [T.stSpec, specCount === null ? '–' : specCount + ' / ' + R.s.length]
    ];
    $('stats').innerHTML = items.map(function (it) {
      return '<div><dt>' + esc(it[0]) + '</dt><dd>' + esc(it[1]) + '</dd></div>';
    }).join('');
  }

  function setCaption(fn) {
    caption = fn;
    $('caption').innerHTML = fn();
  }

  function setStage(stage) {
    var at = STAGES.indexOf(stage);
    Array.prototype.forEach.call($('stages').children, function (li, i) {
      li.classList.toggle('active', i === at);
      li.classList.toggle('done', i < at);
    });
  }

  // ---------------------------------------------------------------- events
  var csvName = function () { return 'Saidas/khammingDiference2-outk' + R.k + '-alpha-1.csv'; };

  function buildEvents() {
    var ev = [];
    res.steps.forEach(function (st, n) {
      ev.push({
        stage: 'compare',
        run: function (fast) {
          var v = view.mx;
          if (n === 0) {
            term({ cls: 'out', text: 'Lendo os arquivos de entrada em busca do tamanho da maior sequência.' });
            term({ cls: 'out', text: 'Leitura terminada!' });
            term({ cls: 'hl', text: 'Algoritmo rodando... ' });
          }
          walksDone = n + 1;
          var key = st.b + ':' + st.i + ':' + st.j;
          var x = v.colX(st.i), y = v.rowY[st.b + ':' + st.j];
          var rec = { st: st, txt: null };
          if (v.c >= 16) {
            rec.txt = el('text', { 'class': 'val', x: x + v.c / 2, y: y + v.ch / 2 + 0.5 }, v.gVals);
            rec.txt.textContent = need(st);
          }
          v.filled.push(rec);
          paintCell(rec);
          v.cursor.setAttribute('x', x);
          v.cursor.setAttribute('y', y);
          v.cursor.setAttribute('visibility', 'visible');
          if (v.curHead >= 0) v.heads[v.curHead].classList.remove('cur');
          v.heads[st.i].classList.add('cur'); v.curHead = st.i;
          if (v.curRow) v.curRow.classList.remove('cur');
          v.curRow = v.rlabs[st.b + ':' + st.j]; v.curRow.classList.add('cur');
          if (v.lastFlash) v.lastFlash.classList.remove('flash');
          if (st.after !== st.before) {
            var mb = v.maxBoxes[st.i];
            mb.setAttribute('x', x + 0.5); mb.setAttribute('y', y + 0.5); mb.setAttribute('visibility', 'visible');
            v.raw[st.i].txt.textContent = st.after;
            v.raw[st.i].txt.classList.add('flash');
            v.lastFlash = v.raw[st.i].txt;
          }
          if (!fast) drawStrip(st, true); else view.lastStep = st;
          setCaption(function () {
            var upd = st.after !== st.before
              ? t('updUp', { i: st.i + 1, a: st.before, b: st.after })
              : t('updKeep', { i: st.i + 1, a: st.after });
            var vars = { i: st.i + 1, j: st.j + 1, t: tName(st.b), k: R.k, len: st.len, need: st.len + 1, upd: upd };
            return t(st.complete ? 'capWalk' : 'capWalkOut', vars, ['upd']);
          });
          renderStats();
        }
      });
    });

    var lenB = R.B.length ? R.B[R.B.length - 1].seq.length : 0;
    res.r.forEach(function (rv, i) {
      ev.push({
        stage: 'check',
        run: function () {
          var v = view.mx;
          if (i === 0) {
            v.cursor.setAttribute('visibility', 'hidden');
            if (v.curRow) v.curRow.classList.remove('cur');
            if (v.lastFlash) v.lastFlash.classList.remove('flash');
          }
          if (v.curHead >= 0) v.heads[v.curHead].classList.remove('cur');
          v.heads[i].classList.add('cur'); v.curHead = i;
          var f = v.fin[i];
          f.txt.textContent = rv;
          f.rect.setAttribute('class', 'rcell ' + (rv > 0 ? 'final' : 'none'));
          var raw = res.raw[i];
          setCaption(function () {
            return rv > 0 ? t('capOk', { i: i + 1, r: rv }) : t('capNo', { i: i + 1, r: raw, left: R.s.length - i, lenB: lenB });
          });
        }
      });
    });

    ev.push({
      stage: 'done',
      run: function () {
        var v = view.mx;
        if (v.curHead >= 0) v.heads[v.curHead].classList.remove('cur');
        specCount = res.r.filter(function (x) { return x > 0; }).length;
        term({ cls: 'out', text: '1 sequência(s) analisada(s).' });
        term({ cls: 'out', text: 'Arquivo criado: ' + csvName() });
        term({ cls: 'out', text: 'Tempo de execucao: 0 hora(s) 0 minuto(s) 0 segundo(s)' });
        term({ cls: 'cmd', text: 'cat ' + csvName() });
        term({ cls: 'out', text: '>' + R.A[0].name });
        term({ cls: 'out', text: res.r.map(function (_, i) { return i; }).join(',') + ',' });
        term({ cls: 'hl', text: res.r.join(',') + ',' });
        drawBars();
        renderSubs();
        var first = res.r.findIndex(function (x) { return x > 0; });
        if (first >= 0) select(first);
        renderStats();
        setCaption(function () {
          return specCount ? t('capDone', { n: specCount, m: R.s.length }) : t('capNone');
        });
      }
    });
    return ev;
  }

  // ---------------------------------------------------------------- player
  function rate(stage) {
    var base = { compare: Math.max(3, res.steps.length / 25), check: 4, done: 1 }[stage];
    return base * SPEEDS[+$('speed').value];
  }

  function applyNext(fast) {
    if (idx >= events.length) return false;
    var e = events[idx++];
    if (view.stage !== e.stage) { view.stage = e.stage; setStage(e.stage); }
    e.run(fast);
    if (idx >= events.length) {
      Array.prototype.forEach.call($('stages').children, function (li) { li.classList.add('done'); li.classList.remove('active'); });
      pause();
    }
    return true;
  }

  function frame(ts) {
    if (!playing) return;
    var dt = lastTs ? Math.min((ts - lastTs) / 1000, 0.1) : 0;
    lastTs = ts;
    if (idx < events.length) acc += dt * rate(events[idx].stage);
    var budget = 300, ran = 0;
    while (acc >= 1 && idx < events.length && budget-- > 0) {
      var before = events[idx].stage;
      // when many walks run in one frame, only the last one redraws the strip
      var fast = acc >= 2 && events[idx].stage === 'compare';
      applyNext(fast);
      ran++;
      acc -= 1;
      if (idx < events.length && events[idx].stage !== before) { acc = 0; break; }
    }
    if (ran > 1 && view.lastStep) drawStrip(view.lastStep, false);
    if (playing) requestAnimationFrame(frame);
  }

  function play() {
    if (idx >= events.length) restart();
    playing = true; lastTs = 0; acc = 1;
    updateButtons();
    requestAnimationFrame(frame);
  }
  function pause() { playing = false; updateButtons(); }

  function updateButtons() {
    var T = TEXT[lang];
    $('play').textContent = playing ? T.pause : (idx >= events.length && events.length ? T.replay : T.play);
    var end = idx >= events.length;
    $('step').disabled = end;
    $('skip').disabled = end;
  }

  function skipStage() {
    if (idx >= events.length) return;
    var stage = events[idx].stage;
    while (idx < events.length && events[idx].stage === stage) applyNext(true);
    if (stage === 'compare' && view.lastStep) drawStrip(view.lastStep, false);
  }

  // ---------------------------------------------------------------- setup
  function setup() {
    idx = 0; acc = 0; walksDone = 0; specCount = null;
    view = {};
    termLines = [];
    $('strip').textContent = '';
    $('cmp-meta').textContent = '';
    $('bars').textContent = '';
    $('subs').textContent = '';
    drawMatrix();
    events = buildEvents();
    term({ cls: 'cmd', text: './khammingDiference2 alpha.fasta beta.fasta ' + R.k });
    term({ cls: 'dim', key: 'tComment' });
    renderStats();
    setStage(null);
    setCaption(function () { return t('idle'); });
    updateButtons();
  }

  function restart() { pause(); setup(); }

  function readInputs() {
    var k = parseInt($('k').value, 10);
    if (!(k >= 1 && k <= 8)) return { error: t('errK') };
    var s = SSP.cleanSequence($('seq').value);
    if (s.length < 1 || s.length > MAX_SEQ) return { error: t('errS', { max: MAX_SEQ }) };
    var B = SSP.parseSet($('setb').value);
    if (!B.length) return { error: t('errB') };
    var walks = B.reduce(function (a, b) { return a + b.seq.length; }, 0) * s.length;
    if (walks > MAX_WALKS) return { error: t('errSize', { n: walks, max: MAX_WALKS }) };
    return { s: s, b: $('setb').value, k: k };
  }

  function runFromInputs(autoplay) {
    var inp = readInputs();
    var err = $('error');
    if (inp.error) { err.innerHTML = inp.error; err.hidden = false; return; }
    err.hidden = true;
    pause();
    R = SSP.run('>s\n' + inp.s, inp.b, inp.k);
    R.s = inp.s;
    res = R.results[0];
    setup();
    if (autoplay) play();
  }

  function fillPresets() {
    var sel = $('preset'), cur = sel.value;
    sel.textContent = '';
    PRESETS.forEach(function (p, i) {
      var o = document.createElement('option'); o.value = String(i); o.textContent = p[lang]; sel.appendChild(o);
    });
    var o = document.createElement('option'); o.value = 'custom'; o.textContent = TEXT[lang].custom; sel.appendChild(o);
    sel.value = cur || '0';
  }

  function loadPreset(i) {
    var p = PRESETS[i];
    $('seq').value = p.s;
    $('setb').value = p.b;
    $('k').value = p.k;
  }

  // ---------------------------------------------------------------- language
  function applyLang(next) {
    lang = next;
    var T = TEXT[lang];
    staticNodes.forEach(function (node, i) {
      var key = node.getAttribute('data-i18n');
      node.innerHTML = lang === 'pt' && PT_STATIC[key] ? PT_STATIC[key] : staticEn[i];
    });
    document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';
    document.title = T.docTitle;
    var btn = $('lang-toggle');
    btn.textContent = T.toggle;
    btn.setAttribute('lang', T.toggleLang);
    btn.setAttribute('aria-label', T.toggleLabel);
    fillPresets();
    if (R) {
      renderTerminal();
      renderStats();
      labelFooter();
      if (view.lastStep && $('strip').childNodes.length) drawStrip(view.lastStep, false);
      if (specCount !== null) { renderSubs(); if (view.bars && view.bars.sel >= 0) select(view.bars.sel); }
      if (caption) $('caption').innerHTML = caption();
    }
    updateButtons();
    try { history.replaceState(null, '', lang === 'pt' ? '?lang=pt' : location.pathname); } catch (e) { /* file:// */ }
  }

  // ---------------------------------------------------------------- wiring
  $('lang-toggle').addEventListener('click', function () { applyLang(lang === 'en' ? 'pt' : 'en'); });
  $('preset').addEventListener('change', function () {
    if (this.value === 'custom') return;
    loadPreset(+this.value);
    runFromInputs(true);
  });
  ['setb', 'seq', 'k'].forEach(function (id) {
    $(id).addEventListener('input', function () { $('preset').value = 'custom'; });
  });
  $('seq').addEventListener('keydown', function (e) { if (e.key === 'Enter') runFromInputs(true); });
  $('run').addEventListener('click', function () { runFromInputs(true); });
  $('play').addEventListener('click', function () { if (playing) pause(); else play(); });
  $('step').addEventListener('click', function () { pause(); applyNext(false); updateButtons(); });
  $('skip').addEventListener('click', function () { skipStage(); updateButtons(); });
  $('restart').addEventListener('click', function () { restart(); });
  $('speed').addEventListener('input', function () { $('speed-out').textContent = SPEEDS[+this.value] + '×'; });
  if (window.matchMedia) window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', recolor);

  var params = new URLSearchParams(location.search);
  var startLang = params.get('lang') === 'pt' || (!params.get('lang') && /^pt/i.test(navigator.language || '')) ? 'pt' : 'en';
  applyLang(startLang);
  loadPreset(0);
  $('preset').value = '0';
  runFromInputs(false);
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce) setTimeout(play, 700);
})();
