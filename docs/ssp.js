/*
  SSP (Specific Substring Problem) with Hamming distance: the exact cubic
  algorithm of Exato/khammingDiference1.cpp ported to JavaScript for the demo.

  For a sequence s of set A, r[i] is the length of the shortest substring of s
  starting at i that has at least k differences from every substring of the
  same length of every sequence in set B. -1 means there is none.

  For each start i of s and each start j of a sequence t of B the algorithm
  walks along the diagonal until it finds k mismatches. The length of that
  walk is the shortest window starting at i that t[j..] cannot match with
  fewer than k differences; r[i] is the largest such length over all (t, j).

  Runs in the browser (window.SSP) and in Node (module.exports).
*/
(function (root) {
  'use strict';

  function cleanSequence(text) {
    return String(text || '').toUpperCase().replace(/[^A-Z]/g, '');
  }

  // FASTA (">name" followed by one sequence line) or one sequence per line.
  function parseSet(text) {
    var out = [], name = null;
    String(text || '').split(/\r?\n/).forEach(function (line) {
      line = line.trim();
      if (!line) return;
      if (line.charAt(0) === '>') { name = line.slice(1).trim(); return; }
      var seq = cleanSequence(line);
      if (seq) out.push({ name: name || ('seq' + (out.length + 1)), seq: seq });
      name = null;
    });
    return out;
  }

  // One diagonal walk from u[posU] against v[posV], same loop as SSP() in C++.
  function walk(u, posU, v, posV, k) {
    var h = 0, errors = 0, len = 0, mism = [];
    while (errors < k && posV + h < v.length && posU + h < u.length) {
      if (v.charAt(posV + h) !== u.charAt(posU + h)) { errors++; mism.push(h); }
      if (errors <= k) len++;
      h++;
    }
    return { len: len, errors: errors, mism: mism, complete: errors >= k };
  }

  // Runs one sequence u of A against the whole set B and records every walk.
  function solve(u, B, k) {
    var r = [], steps = [], i, b, j;
    for (i = 0; i < u.length; i++) r.push(k);
    for (b = 0; b < B.length; b++) {
      var v = B[b].seq;
      for (i = 0; i < u.length; i++) {
        for (j = 0; j < v.length; j++) {
          var w = walk(u, i, v, j, k);
          var before = r[i];
          // the two update rules of khammingDiference1.cpp
          if (w.complete && r[i] <= w.len) r[i] = Math.max(r[i], w.len);
          else if (!w.complete && w.len >= r[i]) r[i] = w.len + 1;
          steps.push({ b: b, i: i, j: j, len: w.len, complete: w.complete, mism: w.mism, before: before, after: r[i] });
        }
      }
    }
    // final check from executaTodos: a length that does not fit is not an answer
    var lastLen = B.length ? B[B.length - 1].seq.length : 0;
    var raw = r.slice();
    for (i = 0; i < u.length; i++) {
      if (r[i] > lastLen || r[i] > u.length - i) r[i] = -1;
    }
    return { r: r, raw: raw, steps: steps };
  }

  function run(aText, bText, k) {
    var A = parseSet(aText), B = parseSet(bText);
    var results = A.map(function (a) { return solve(a.seq, B, k); });
    return { A: A, B: B, k: k, results: results };
  }

  var api = { parseSet: parseSet, cleanSequence: cleanSequence, walk: walk, solve: solve, run: run };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SSP = api;
})(this);
