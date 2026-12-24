/* Pure helpers — usable in browser and Node tests. */
(function (root) {
  'use strict';
  function formatBytes(n) {
    if (!isFinite(n) || n < 0) return '—';
    if (n < 1024) return n + ' B';
    var u = ['KB', 'MB', 'GB'], v = n / 1024, i = 0;
    while (v >= 1024 && i < u.length - 1) { v /= 1024; i++; }
    return (v >= 100 ? v.toFixed(0) : v.toFixed(1)) + ' ' + u[i];
  }
  function resizeDims(w, h, opts) {
    opts = opts || {};
    var nw = w, nh = h;
    if (opts.percent) { nw = Math.round(w * opts.percent / 100); nh = Math.round(h * opts.percent / 100); }
    else if (opts.width && opts.height && !opts.keepAspect) { nw = opts.width; nh = opts.height; }
    else if (opts.width) { nw = opts.width; nh = Math.round(h * opts.width / w); }
    else if (opts.height) { nh = opts.height; nw = Math.round(w * opts.height / h); }
    return { width: Math.max(1, nw), height: Math.max(1, nh) };
  }
  function parseCSV(text) {
    var rows = [], row = [], cur = '', q = false, i, c;
    text = String(text).replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    for (i = 0; i < text.length; i++) {
      c = text[i];
      if (q) {
        if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; }
        else cur += c;
      } else if (c === '"') q = true;
      else if (c === ',') { row.push(cur); cur = ''; }
      else if (c === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
      else cur += c;
    }
    if (cur !== '' || row.length) { row.push(cur); rows.push(row); }
    return rows.filter(function (r) { return r.length > 1 || (r[0] || '').trim() !== ''; });
  }
  function csvToObjects(text) {
    var rows = parseCSV(text); if (!rows.length) return [];
    var head = rows[0].map(function (h, i) { return h.trim() || ('col' + (i + 1)); });
    return rows.slice(1).map(function (r) {
      var o = {}; head.forEach(function (h, i) { o[h] = r[i] !== undefined ? r[i] : ''; }); return o;
    });
  }
  function escCSV(v) {
    v = v === null || v === undefined ? '' : String(v);
    return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
  }
  function objectsToCSV(arr) {
    if (!Array.isArray(arr) || !arr.length) throw new Error('JSON must be a non-empty array of objects.');
    var keys = [];
    arr.forEach(function (o) { Object.keys(o || {}).forEach(function (k) { if (keys.indexOf(k) < 0) keys.push(k); }); });
    var lines = [keys.map(escCSV).join(',')];
    arr.forEach(function (o) { lines.push(keys.map(function (k) { return escCSV(o ? o[k] : ''); }).join(',')); });
    return lines.join('\n');
  }
  function escHtml(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function inlineMd(s) {
    return escHtml(s)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>')
      .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2">$1</a>');
  }
  function mdToHtml(md) {
    var lines = String(md).split(/\r?\n/), out = [], inList = false, inCode = false, code = [];
    function closeList() { if (inList) { out.push('</ul>'); inList = false; } }
    lines.forEach(function (ln) {
      if (/^```/.test(ln)) {
        if (inCode) { out.push('<pre><code>' + escHtml(code.join('\n')) + '</code></pre>'); code = []; inCode = false; }
        else { closeList(); inCode = true; }
        return;
      }
      if (inCode) { code.push(ln); return; }
      var m;
      if ((m = ln.match(/^(#{1,6})\s+(.*)/))) { closeList(); out.push('<h' + m[1].length + '>' + inlineMd(m[2]) + '</h' + m[1].length + '>'); }
      else if ((m = ln.match(/^\s*[-*]\s+(.*)/))) { if (!inList) { out.push('<ul>'); inList = true; } out.push('<li>' + inlineMd(m[1]) + '</li>'); }
      else if (/^\s*$/.test(ln)) closeList();
      else if ((m = ln.match(/^>\s?(.*)/))) { closeList(); out.push('<blockquote>' + inlineMd(m[1]) + '</blockquote>'); }
      else { closeList(); out.push('<p>' + inlineMd(ln) + '</p>'); }
    });
    if (inCode) out.push('<pre><code>' + escHtml(code.join('\n')) + '</code></pre>');
    closeList();
    return out.join('\n');
  }
  function htmlToText(html) {
    return String(html)
      .replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '')
      .replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|li|h[1-6]|tr)>/gi, '\n')
      .replace(/<[^>]+>/g, '')
      .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
      .replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  }
  function changeExt(name, ext) {
    ext = String(ext).replace(/^\./, '').trim().toLowerCase();
    var base = String(name).replace(/\.[^.\\/]+$/, '');
    return ext ? base + '.' + ext : base;
  }
  function convertLineEndings(text, mode) {
    var t = String(text).replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    return mode === 'crlf' ? t.replace(/\n/g, '\r\n') : t;
  }
  function wrapText(text, maxChars) {
    var out = [];
    String(text).split(/\r?\n/).forEach(function (para) {
      if (!para) { out.push(''); return; }
      var words = para.split(/\s+/), line = '';
      words.forEach(function (w) {
        if ((line + ' ' + w).trim().length > maxChars && line) { out.push(line); line = w; }
        else line = (line + ' ' + w).trim();
        while (line.length > maxChars) { out.push(line.slice(0, maxChars)); line = line.slice(maxChars); }
      });
      if (line) out.push(line);
    });
    return out;
  }
  /* Binary-search quality for a target size. encode(q)->Promise<size>. Returns best q under target. */
  function searchQuality(encode, targetBytes, minQ, maxQ) {
    minQ = minQ === undefined ? 0.05 : minQ; maxQ = maxQ === undefined ? 0.95 : maxQ;
    var lo = minQ, hi = maxQ, best = null, steps = 0;
    function step() {
      if (steps++ >= 8 || hi - lo < 0.02) return Promise.resolve(best);
      var q = (lo + hi) / 2;
      return encode(q).then(function (size) {
        if (size <= targetBytes) { best = { quality: q, size: size }; lo = q; } else hi = q;
        return step();
      });
    }
    return encode(maxQ).then(function (size) {
      if (size <= targetBytes) return { quality: maxQ, size: size };
      return step();
    });
  }
  var api = { formatBytes: formatBytes, resizeDims: resizeDims, parseCSV: parseCSV, csvToObjects: csvToObjects,
    objectsToCSV: objectsToCSV, mdToHtml: mdToHtml, htmlToText: htmlToText, changeExt: changeExt,
    convertLineEndings: convertLineEndings, wrapText: wrapText, searchQuality: searchQuality, escHtml: escHtml };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.ConverterCore = api;
})(typeof window !== 'undefined' ? window : globalThis);
