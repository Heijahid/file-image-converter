'use strict';
var C = window.ConverterCore;
var $ = function (id) { return document.getElementById(id); };
var lang = localStorage.getItem('fic-lang') || 'en';
var I18N = {
  en: { choose: 'What do you want to work with?', image: 'Image', file: 'File',
    imageDesc: 'Resize, compress to a target KB/MB, crop, filters, watermark, format, OCR…',
    fileDesc: 'CSV ↔ JSON, Markdown, text → PDF, PDF tools, ZIP, code/text files…',
    honest: 'Honest note: Word/Excel → PDF and PDF → Word do not work reliably in a browser, so they are not faked here. Background removal is also left out — free browser versions cut poorly.',
    change: 'Change Image / File', allTools: 'All tools', drop: 'Drop file(s) here or click to choose',
    run: 'Convert & Download', working: 'Working…', done: 'Done ✅', pickFirst: 'Choose a file first.',
    imgTools: '🖼️ Image tools', fileTools: '📄 File tools' },
  bn: { choose: 'কী নিয়ে কাজ করতে চাও?', image: 'ছবি (Image)', file: 'ফাইল (File)',
    imageDesc: 'Resize, নির্দিষ্ট KB/MB-তে compress, crop, filter, watermark, format, OCR…',
    fileDesc: 'CSV ↔ JSON, Markdown, text → PDF, PDF tool, ZIP, code/text ফাইল…',
    honest: 'সত্যি কথা: Word/Excel → PDF আর PDF → Word browser-এ ঠিকমতো হয় না, তাই এখানে fake করা হয়নি। Background removal-ও বাদ — free browser version খারাপ কাটে।',
    change: 'Image / File বদলাও', allTools: 'সব tool', drop: 'ফাইল এখানে ছাড়ো বা click করে বেছে নাও',
    run: 'Convert করে Download', working: 'কাজ চলছে…', done: 'হয়ে গেছে ✅', pickFirst: 'আগে ফাইল বেছে নাও।',
    imgTools: '🖼️ ছবির tool', fileTools: '📄 ফাইলের tool' }
};
function t(k) { return (I18N[lang] && I18N[lang][k]) || I18N.en[k] || k; }
function applyLang() {
  document.querySelectorAll('[data-i18n]').forEach(function (el) { el.textContent = t(el.dataset.i18n); });
  $('langBtn').textContent = lang === 'en' ? 'বাংলা' : 'English';
  $('dropText').textContent = t('drop'); $('runBtn').textContent = t('run');
  if (state.kind) $('toolsTitle').textContent = t(state.kind === 'image' ? 'imgTools' : 'fileTools');
  localStorage.setItem('fic-lang', lang);
}
function applyTheme() {
  var dark = document.documentElement.dataset.theme === 'dark';
  $('themeBtn').textContent = dark ? '☀️ Light' : '🌙 Dark';
  localStorage.setItem('fic-theme', dark ? 'dark' : 'light');
}
$('themeBtn').onclick = function () {
  document.documentElement.dataset.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme();
};
$('langBtn').onclick = function () { lang = lang === 'en' ? 'bn' : 'en'; applyLang(); };

/* ---------- tool definitions ---------- */
var F = {
  format: { id: 'format', label: 'Output format', type: 'select', options: [['image/jpeg', 'JPG'], ['image/png', 'PNG'], ['image/webp', 'WebP']] },
  quality: { id: 'quality', label: 'Quality (JPG/WebP)', type: 'range', min: 10, max: 100, value: 88 }
};
var TOOLS = [
  /* image */
  { id: 'resize', kind: 'image', icon: '📐', name: 'Resize image', desc: 'By percent or pixels', grad: 'linear-gradient(135deg,#22c55e,#166534)', accept: 'image/*',
    fields: [{ id: 'mode', label: 'Resize by', type: 'select', options: [['percent', 'Percent %'], ['px', 'Pixels (width)']] },
      { id: 'percent', label: 'Percent %', type: 'number', value: 50, min: 1 },
      { id: 'width', label: 'New width (px)', type: 'number', value: 1200, min: 1 }, F.format, F.quality] },
  { id: 'compress', kind: 'image', icon: '🗜️', name: 'Compress to size', desc: 'Fit under a target KB / MB', grad: 'linear-gradient(135deg,#84cc16,#3f6212)', accept: 'image/*',
    fields: [{ id: 'target', label: 'Target size', type: 'number', value: 200, min: 1 },
      { id: 'unit', label: 'Unit', type: 'select', options: [['kb', 'KB'], ['mb', 'MB']] }, F.format] },
  { id: 'crop', kind: 'image', icon: '✂️', name: 'Crop image', desc: 'Cut % from each side', grad: 'linear-gradient(135deg,#65a30d,#365314)', accept: 'image/*',
    fields: [{ id: 'left', label: 'Left %', type: 'range', min: 0, max: 45, value: 0 }, { id: 'right', label: 'Right %', type: 'range', min: 0, max: 45, value: 0 },
      { id: 'top', label: 'Top %', type: 'range', min: 0, max: 45, value: 0 }, { id: 'bottom', label: 'Bottom %', type: 'range', min: 0, max: 45, value: 0 }, F.format, F.quality] },
  { id: 'rotate', kind: 'image', icon: '🔄', name: 'Rotate / Flip', desc: '90° steps and mirror', grad: 'linear-gradient(135deg,#4d7c0f,#1a2e05)', accept: 'image/*',
    fields: [{ id: 'angle', label: 'Rotate', type: 'select', options: [['0', '0°'], ['90', '90°'], ['180', '180°'], ['270', '270°']] },
      { id: 'flipH', label: 'Flip horizontal', type: 'check' }, { id: 'flipV', label: 'Flip vertical', type: 'check' }, F.format, F.quality] },
  { id: 'filters', kind: 'image', icon: '🎨', name: 'Filters', desc: 'Grayscale, sepia, brightness…', grad: 'linear-gradient(135deg,#16a34a,#14532d)', accept: 'image/*',
    fields: [{ id: 'preset', label: 'Preset', type: 'select', options: [['none', 'None'], ['grayscale(1)', 'Black & white'], ['sepia(0.8)', 'Sepia'], ['invert(1)', 'Invert']] },
      { id: 'brightness', label: 'Brightness %', type: 'range', min: 40, max: 180, value: 100 },
      { id: 'contrast', label: 'Contrast %', type: 'range', min: 40, max: 180, value: 100 },
      { id: 'saturate', label: 'Saturation %', type: 'range', min: 0, max: 220, value: 100 },
      { id: 'blur', label: 'Blur (px)', type: 'range', min: 0, max: 10, value: 0 }, F.format, F.quality] },
  { id: 'watermark', kind: 'image', icon: '💧', name: 'Watermark', desc: 'Add your name / text', grad: 'linear-gradient(135deg,#15803d,#052e16)', accept: 'image/*',
    fields: [{ id: 'text', label: 'Watermark text', type: 'text', value: '© My Photo' },
      { id: 'pos', label: 'Position', type: 'select', options: [['br', 'Bottom right'], ['bl', 'Bottom left'], ['center', 'Center (diagonal)'], ['tr', 'Top right']] },
      { id: 'opacity', label: 'Opacity %', type: 'range', min: 10, max: 100, value: 60 }, F.format, F.quality] },
  { id: 'imgformat', kind: 'image', icon: '🔁', name: 'Convert format', desc: 'JPG ↔ PNG ↔ WebP', grad: 'linear-gradient(135deg,#77a83b,#3f6212)', accept: 'image/*', fields: [F.format, F.quality] },
  { id: 'batch', kind: 'image', icon: '🗂️', name: 'Batch images', desc: 'Many images at once → ZIP', grad: 'linear-gradient(135deg,#5b8c3e,#274e13)', accept: 'image/*', multiple: true,
    fields: [{ id: 'percent', label: 'Resize % (100 = same)', type: 'number', value: 100, min: 1 },
      { id: 'targetKB', label: 'Max size each, KB (0 = no limit)', type: 'number', value: 0, min: 0 }, F.format, F.quality] },
  { id: 'ocr', kind: 'image', icon: '🔤', name: 'Image → Text (OCR)', desc: 'Read English / Bangla text', grad: 'linear-gradient(135deg,#22c55e,#166534)', accept: 'image/*',
    fields: [{ id: 'ocrlang', label: 'Language', type: 'select', options: [['eng', 'English'], ['ben', 'Bangla'], ['eng+ben', 'English + Bangla']] }] },
  /* file */
  { id: 'csvjson', kind: 'file', icon: '📊', name: 'CSV ↔ JSON', desc: 'Table to JSON and back', grad: 'linear-gradient(135deg,#84cc16,#3f6212)', accept: '.csv,.json,.txt',
    fields: [{ id: 'dir', label: 'Direction', type: 'select', options: [['csv2json', 'CSV → JSON'], ['json2csv', 'JSON → CSV']] }] },
  { id: 'mdhtml', kind: 'file', icon: '📝', name: 'Markdown / HTML / Text', desc: 'MD → HTML, HTML → text…', grad: 'linear-gradient(135deg,#65a30d,#365314)', accept: '.md,.markdown,.html,.htm,.txt',
    fields: [{ id: 'dir', label: 'Convert', type: 'select', options: [['md2html', 'Markdown → HTML'], ['html2txt', 'HTML → plain text'], ['txt2html', 'Text → HTML page'], ['html2md', 'HTML → Markdown (basic)']] }] },
  { id: 'jsonfmt', kind: 'file', icon: '{ }', name: 'JSON formatter', desc: 'Pretty-print or minify', grad: 'linear-gradient(135deg,#4d7c0f,#1a2e05)', accept: '.json,.txt',
    fields: [{ id: 'mode', label: 'Mode', type: 'select', options: [['pretty', 'Pretty (2 spaces)'], ['minify', 'Minify']] }] },
  { id: 'txtpdf', kind: 'file', icon: '📕', name: 'Text → PDF', desc: 'TXT / MD / code to PDF', grad: 'linear-gradient(135deg,#16a34a,#14532d)', accept: '.txt,.md,.py,.js,.html,.css,.csv,.json',
    fields: [{ id: 'title', label: 'Title (optional)', type: 'text', value: '' }, { id: 'size', label: 'Font size', type: 'number', value: 11, min: 7, max: 24 }] },
  { id: 'imgpdf', kind: 'file', icon: '🖼️', name: 'Images → PDF', desc: 'One image per page', grad: 'linear-gradient(135deg,#15803d,#052e16)', accept: 'image/*', multiple: true, fields: [] },
  { id: 'pdfimg', kind: 'file', icon: '📄', name: 'PDF → Images', desc: 'Every page as PNG (ZIP)', grad: 'linear-gradient(135deg,#77a83b,#3f6212)', accept: '.pdf,application/pdf',
    fields: [{ id: 'scale', label: 'Quality', type: 'select', options: [['1.5', 'Normal'], ['2.5', 'High'], ['3.5', 'Very high']] }] },
  { id: 'pdftxt', kind: 'file', icon: '🔡', name: 'PDF → Text', desc: 'Extract the text layer', grad: 'linear-gradient(135deg,#5b8c3e,#274e13)', accept: '.pdf,application/pdf', fields: [] },
  { id: 'zipmake', kind: 'file', icon: '🗜️', name: 'Make ZIP', desc: 'Pack many files into one', grad: 'linear-gradient(135deg,#22c55e,#166534)', accept: '*/*', multiple: true, fields: [] },
  { id: 'zipopen', kind: 'file', icon: '📦', name: 'Open ZIP', desc: 'List + extract all files', grad: 'linear-gradient(135deg,#84cc16,#3f6212)', accept: '.zip,application/zip', fields: [] },
  { id: 'rename', kind: 'file', icon: '🏷️', name: 'Code / text convert', desc: 'Change extension, line endings', grad: 'linear-gradient(135deg,#65a30d,#365314)', accept: '.txt,.md,.html,.css,.js,.py,.c,.cpp,.java,.json,.csv,.xml,.yml,.yaml',
    fields: [{ id: 'ext', label: 'New extension (e.g. py, html, txt)', type: 'text', value: 'txt' },
      { id: 'eol', label: 'Line endings', type: 'select', options: [['keep', 'Keep as is'], ['lf', 'LF (Linux/Mac)'], ['crlf', 'CRLF (Windows)']] }] }
];
var state = { kind: null, tool: null, files: [] };

function show(step) {
  ['chooseStep', 'toolsStep', 'panelStep'].forEach(function (s) { $(s).hidden = s !== step; });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
function choose(kind) {
  state.kind = kind;
  $('toolsTitle').textContent = t(kind === 'image' ? 'imgTools' : 'fileTools');
  var grid = $('toolGrid'); grid.innerHTML = '';
  TOOLS.filter(function (x) { return x.kind === kind; }).forEach(function (tool) {
    var b = document.createElement('button');
    b.className = 'card'; b.type = 'button'; b.style.background = tool.grad;
    b.innerHTML = '<span class="icon"></span><span class="name"></span><span class="desc"></span>';
    b.children[0].textContent = tool.icon; b.children[1].textContent = tool.name; b.children[2].textContent = tool.desc;
    b.onclick = function () { openTool(tool); };
    grid.appendChild(b);
  });
  show('toolsStep');
}
$('chooseImage').onclick = function () { choose('image'); };
$('chooseFile').onclick = function () { choose('file'); };
$('backToChoose').onclick = function () { show('chooseStep'); };
$('backToTools').onclick = function () { choose(state.kind); };

function openTool(tool) {
  state.tool = tool; state.files = [];
  $('panelTitle').textContent = tool.icon + ' ' + tool.name;
  var inp = $('fileInput');
  inp.accept = tool.accept || '*/*'; inp.multiple = !!tool.multiple; inp.value = '';
  $('fileInfo').textContent = ''; $('status').textContent = ''; $('result').hidden = true;
  var box = $('options'); box.innerHTML = '';
  tool.fields.forEach(function (f) {
    var lab = document.createElement('label');
    lab.className = 'field' + (f.type === 'check' ? ' check' : '');
    var el;
    if (f.type === 'select') {
      el = document.createElement('select');
      f.options.forEach(function (o) { var op = document.createElement('option'); op.value = o[0]; op.textContent = o[1]; el.appendChild(op); });
    } else {
      el = document.createElement('input');
      el.type = f.type === 'check' ? 'checkbox' : f.type;
      if (f.value !== undefined) el.value = f.value;
      if (f.min !== undefined) el.min = f.min;
      if (f.max !== undefined) el.max = f.max;
    }
    el.id = 'opt-' + f.id; el.dataset.fid = f.id;
    if (f.type === 'check') { lab.appendChild(el); lab.appendChild(document.createTextNode(f.label)); }
    else { lab.appendChild(document.createTextNode(f.label)); lab.appendChild(el); }
    if (f.type === 'range') {
      var val = document.createElement('small'); val.textContent = el.value;
      el.oninput = function () { val.textContent = el.value; };
      lab.appendChild(val);
    }
    box.appendChild(lab);
  });
  show('panelStep');
}
function opt(id) { var el = $('opt-' + id); if (!el) return undefined; return el.type === 'checkbox' ? el.checked : el.value; }
function num(id, d) { var v = parseFloat(opt(id)); return isNaN(v) ? d : v; }

/* file picking */
var drop = $('drop');
drop.onclick = function () { $('fileInput').click(); };
drop.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') $('fileInput').click(); };
['dragover', 'dragenter'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('over'); }); });
['dragleave', 'drop'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove('over'); }); });
drop.addEventListener('drop', function (e) { setFiles(e.dataTransfer.files); });
$('fileInput').onchange = function () { setFiles(this.files); };
function setFiles(list) {
  state.files = Array.prototype.slice.call(list || []);
  if (!state.tool.multiple && state.files.length > 1) state.files = [state.files[0]];
  $('fileInfo').textContent = state.files.map(function (f) { return f.name + ' (' + C.formatBytes(f.size) + ')'; }).join('  •  ');
  $('status').textContent = ''; $('result').hidden = true;
}
function download(blob, name) {
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click();
  setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
}
function showResult(info, previewBlob, text) {
  $('result').hidden = false;
  $('resultInfo').textContent = info;
  var img = $('preview'), pre = $('textPreview');
  if (previewBlob) { img.src = URL.createObjectURL(previewBlob); img.hidden = false; } else img.hidden = true;
  if (text !== undefined && text !== null) { pre.textContent = String(text).slice(0, 6000); pre.hidden = false; } else pre.hidden = true;
}

/* ---------- image helpers ---------- */
function loadBitmap(file) {
  if (window.createImageBitmap) return createImageBitmap(file);
  return new Promise(function (res, rej) {
    var img = new Image();
    img.onload = function () { res(img); };
    img.onerror = rej;
    img.src = URL.createObjectURL(file);
  });
}
function makeCanvas(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
function canvasBlob(canvas, type, quality) {
  return new Promise(function (res, rej) {
    canvas.toBlob(function (b) { b ? res(b) : rej(new Error('This browser cannot export ' + type + '. Try JPG or PNG.')); }, type, quality);
  });
}
function extFor(type) { return type === 'image/png' ? 'png' : type === 'image/webp' ? 'webp' : 'jpg'; }
function drawTransformed(bmp, transform) {
  var w = bmp.width, h = bmp.height, c, ctx;
  if (transform === 'crop') {
    var l = w * num('left', 0) / 100, r = w * num('right', 0) / 100, tp = h * num('top', 0) / 100, bt = h * num('bottom', 0) / 100;
    c = makeCanvas(w - l - r, h - tp - bt);
    c.getContext('2d').drawImage(bmp, l, tp, w - l - r, h - tp - bt, 0, 0, c.width, c.height);
    return c;
  }
  if (transform === 'rotate') {
    var a = parseInt(opt('angle'), 10) || 0, swap = a === 90 || a === 270;
    c = makeCanvas(swap ? h : w, swap ? w : h); ctx = c.getContext('2d');
    ctx.translate(c.width / 2, c.height / 2); ctx.rotate(a * Math.PI / 180);
    ctx.scale(opt('flipH') ? -1 : 1, opt('flipV') ? -1 : 1);
    ctx.drawImage(bmp, -w / 2, -h / 2);
    return c;
  }
  c = makeCanvas(w, h); ctx = c.getContext('2d');
  if (transform === 'filters') {
    var parts = [];
    if (opt('preset') !== 'none') parts.push(opt('preset'));
    parts.push('brightness(' + num('brightness', 100) + '%)', 'contrast(' + num('contrast', 100) + '%)',
      'saturate(' + num('saturate', 100) + '%)', 'blur(' + num('blur', 0) + 'px)');
    ctx.filter = parts.join(' ');
  }
  ctx.drawImage(bmp, 0, 0);
  if (transform === 'watermark') {
    var text = opt('text') || '©';
    var size = Math.max(16, Math.round(Math.min(w, h) * 0.045));
    ctx.font = '700 ' + size + 'px sans-serif';
    ctx.globalAlpha = num('opacity', 60) / 100;
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = Math.max(1, size / 14);
    var tw = ctx.measureText(text).width, pad = size * 0.7, pos = opt('pos'), x, y;
    if (pos === 'center') {
      ctx.save(); ctx.translate(w / 2, h / 2); ctx.rotate(-Math.atan2(h, w) / 2);
      ctx.textAlign = 'center'; ctx.strokeText(text, 0, 0); ctx.fillText(text, 0, 0); ctx.restore();
    } else {
      x = pos === 'bl' ? pad : w - tw - pad;
      y = pos === 'tr' ? pad + size : h - pad;
      ctx.strokeText(text, x, y); ctx.fillText(text, x, y);
    }
    ctx.globalAlpha = 1;
  }
  return c;
}
function compressCanvas(canvas, type, targetBytes) {
  /* PNG cannot quality-compress: switch to JPG and say so. */
  var note = '';
  if (type === 'image/png') { type = 'image/jpeg'; note = ' (PNG cannot shrink by quality, so JPG was used)'; }
  var current = canvas, scale = 1;
  function attempt() {
    return C.searchQuality(function (q) {
      return canvasBlob(current, type, q).then(function (b) { return b.size; });
    }, targetBytes).then(function (best) {
      if (best) return canvasBlob(current, type, best.quality).then(function (b) { return { blob: b, type: type, note: note, quality: best.quality }; });
      if (scale <= 0.15) return canvasBlob(current, type, 0.05).then(function (b) { return { blob: b, type: type, note: note + ' (smallest possible; still above target)', quality: 0.05 }; });
      scale *= 0.75;
      var nc = makeCanvas(canvas.width * scale, canvas.height * scale);
      nc.getContext('2d').drawImage(canvas, 0, 0, nc.width, nc.height);
      current = nc;
      return attempt();
    });
  }
  return attempt();
}
function imageTool(file, id) {
  return loadBitmap(file).then(function (bmp) {
    var type = opt('format') || 'image/jpeg';
    var q = num('quality', 88) / 100;
    if (id === 'compress') {
      var target = num('target', 200) * (opt('unit') === 'mb' ? 1024 * 1024 : 1024);
      return compressCanvas(drawTransformed(bmp), type, target).then(function (r) {
        return { blob: r.blob, name: C.changeExt(file.name, extFor(r.type)),
          info: file.name + ': ' + C.formatBytes(file.size) + ' → ' + C.formatBytes(r.blob.size) + r.note };
      });
    }
    var canvas;
    if (id === 'resize') {
      var d = opt('mode') === 'px' ? C.resizeDims(bmp.width, bmp.height, { width: num('width', 1200) })
                                   : C.resizeDims(bmp.width, bmp.height, { percent: num('percent', 50) });
      canvas = makeCanvas(d.width, d.height);
      canvas.getContext('2d').drawImage(bmp, 0, 0, d.width, d.height);
    } else canvas = drawTransformed(bmp, id === 'imgformat' ? null : id);
    if (type === 'image/jpeg') { /* white background for transparency */
      var bg = makeCanvas(canvas.width, canvas.height), bctx = bg.getContext('2d');
      bctx.fillStyle = '#ffffff'; bctx.fillRect(0, 0, bg.width, bg.height); bctx.drawImage(canvas, 0, 0); canvas = bg;
    }
    return canvasBlob(canvas, type, q).then(function (blob) {
      return { blob: blob, name: C.changeExt(file.name, extFor(type)),
        info: file.name + ' ' + bmp.width + '×' + bmp.height + ' → ' + canvas.width + '×' + canvas.height +
              ' • ' + C.formatBytes(file.size) + ' → ' + C.formatBytes(blob.size) };
    });
  });
}

/* ---------- file helpers ---------- */
function readText(file) { return file.text(); }
function textBlob(text, type) { return new Blob([text], { type: type || 'text/plain;charset=utf-8' }); }
function htmlPage(title, bodyHtml) {
  return '<!DOCTYPE html>\n<html lang="en"><head><meta charset="UTF-8"><title>' + C.escHtml(title) +
    '</title><style>body{font-family:system-ui,sans-serif;max-width:760px;margin:40px auto;padding:0 18px;line-height:1.65}</style></head><body>\n' +
    bodyHtml + '\n</body></html>';
}
function fileTool(file, id) {
  if (id === 'csvjson') return readText(file).then(function (text) {
    if (opt('dir') === 'csv2json') {
      var out = JSON.stringify(C.csvToObjects(text), null, 2);
      return { blob: textBlob(out, 'application/json'), name: C.changeExt(file.name, 'json'), info: 'CSV → JSON', text: out };
    }
    var csv = C.objectsToCSV(JSON.parse(text));
    return { blob: textBlob(csv, 'text/csv;charset=utf-8'), name: C.changeExt(file.name, 'csv'), info: 'JSON → CSV', text: csv };
  });
  if (id === 'mdhtml') return readText(file).then(function (text) {
    var dir = opt('dir'), out, ext, type = 'text/html;charset=utf-8';
    if (dir === 'md2html') { out = htmlPage(C.changeExt(file.name, ''), C.mdToHtml(text)); ext = 'html'; }
    else if (dir === 'html2txt') { out = C.htmlToText(text); ext = 'txt'; type = 'text/plain;charset=utf-8'; }
    else if (dir === 'txt2html') { out = htmlPage(C.changeExt(file.name, ''), text.split(/\n{2,}/).map(function (p) { return '<p>' + C.escHtml(p).replace(/\n/g, '<br>') + '</p>'; }).join('\n')); ext = 'html'; }
    else { out = C.htmlToText(text.replace(/<h([1-6])[^>]*>/gi, function (m, n) { return '\n' + '#'.repeat(+n) + ' '; })
      .replace(/<li[^>]*>/gi, '\n- ').replace(/<strong[^>]*>(.*?)<\/strong>/gi, '**$1**')); ext = 'md'; type = 'text/markdown;charset=utf-8'; }
    return { blob: textBlob(out, type), name: C.changeExt(file.name, ext), info: 'Converted to .' + ext, text: out };
  });
  if (id === 'jsonfmt') return readText(file).then(function (text) {
    var data = JSON.parse(text);
    var out = opt('mode') === 'minify' ? JSON.stringify(data) : JSON.stringify(data, null, 2);
    return { blob: textBlob(out, 'application/json'), name: C.changeExt(file.name, 'json'),
      info: C.formatBytes(file.size) + ' → ' + C.formatBytes(new Blob([out]).size), text: out };
  });
  if (id === 'rename') return readText(file).then(function (text) {
    var out = opt('eol') === 'keep' ? text : C.convertLineEndings(text, opt('eol'));
    var name = C.changeExt(file.name, opt('ext') || 'txt');
    return { blob: textBlob(out), name: name, info: file.name + ' → ' + name, text: out };
  });
  if (id === 'txtpdf') return readText(file).then(function (text) {
    var PDFLib = window.PDFLib;
    return PDFLib.PDFDocument.create().then(function (doc) {
      return doc.embedFont(PDFLib.StandardFonts.Helvetica).then(function (font) {
        var size = num('size', 11), margin = 50, W = 595, H = 842;
        var maxChars = Math.floor((W - margin * 2) / (size * 0.52));
        var clean = text.replace(/[^\x09\x0A\x0D\x20-\x7E]/g, '?'); /* Helvetica is Latin-only */
        var lines = [];
        var title = (opt('title') || '').trim();
        if (title) lines.push(title.replace(/[^\x20-\x7E]/g, '?'), '');
        lines = lines.concat(C.wrapText(clean, maxChars));
        var page = doc.addPage([W, H]), y = H - margin;
        lines.forEach(function (ln) {
          if (y < margin) { page = doc.addPage([W, H]); y = H - margin; }
          if (ln) page.drawText(ln, { x: margin, y: y, size: size, font: font });
          y -= size * 1.45;
        });
        return doc.save();
      });
    }).then(function (bytes) {
      return { blob: new Blob([bytes], { type: 'application/pdf' }), name: C.changeExt(file.name, 'pdf'),
        info: 'PDF created. Note: Bangla/Unicode letters become “?” in this simple PDF font.' };
    });
  });
  if (id === 'pdftxt' || id === 'pdfimg') {
    return file.arrayBuffer().then(function (buf) {
      var pdfjs = window.pdfjsLib;
      pdfjs.GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';
      return pdfjs.getDocument({ data: buf }).promise;
    }).then(function (pdf) {
      if (id === 'pdftxt') {
        var pages = [];
        var chain = Promise.resolve();
        for (var i = 1; i <= pdf.numPages; i++) (function (n) {
          chain = chain.then(function () {
            return pdf.getPage(n).then(function (p) { return p.getTextContent(); }).then(function (tc) {
              pages.push(tc.items.map(function (it) { return it.str; }).join(' '));
            });
          });
        })(i);
        return chain.then(function () {
          var out = pages.join('\n\n--- page break ---\n\n');
          if (!out.trim()) out = '(No text layer found — this PDF is probably scanned images. Use Image → Text OCR on its pages.)';
          return { blob: textBlob(out), name: C.changeExt(file.name, 'txt'), info: pdf.numPages + ' page(s) read', text: out };
        });
      }
      var zip = new JSZip(), scale = parseFloat(opt('scale')) || 1.5, chain2 = Promise.resolve();
      for (var j = 1; j <= pdf.numPages; j++) (function (n) {
        chain2 = chain2.then(function () {
          $('status').textContent = 'Page ' + n + ' / ' + pdf.numPages + '…';
          return pdf.getPage(n).then(function (p) {
            var vp = p.getViewport({ scale: scale });
            var c = makeCanvas(vp.width, vp.height);
            return p.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise.then(function () { return canvasBlob(c, 'image/png'); });
          }).then(function (b) { zip.file('page-' + String(n).padStart(3, '0') + '.png', b); });
        });
      })(j);
      return chain2.then(function () { return zip.generateAsync({ type: 'blob' }); }).then(function (blob) {
        return { blob: blob, name: C.changeExt(file.name, '') + '-pages.zip', info: pdf.numPages + ' page image(s) in ZIP' };
      });
    });
  }
  if (id === 'zipopen') {
    return JSZip.loadAsync(file).then(function (zip) {
      var names = Object.keys(zip.files).filter(function (n) { return !zip.files[n].dir; });
      if (!names.length) throw new Error('This ZIP has no files inside.');
      if (names.length === 1) {
        return zip.files[names[0]].async('blob').then(function (b) {
          return { blob: b, name: names[0].split('/').pop(), info: 'Extracted 1 file', text: names.join('\n') };
        });
      }
      /* Re-pack is pointless; download each file one by one. */
      var chain = Promise.resolve();
      names.forEach(function (n) {
        chain = chain.then(function () {
          return zip.files[n].async('blob').then(function (b) { download(b, n.split('/').pop()); });
        });
      });
      return chain.then(function () {
        return { blob: null, name: null, info: 'Extracted ' + names.length + ' files (browser may ask to allow multiple downloads)', text: names.join('\n') };
      });
    });
  }
  return Promise.reject(new Error('Unknown tool.'));
}

/* ---------- run ---------- */
$('runBtn').onclick = function () {
  var tool = state.tool;
  if (!state.files.length) { $('status').textContent = t('pickFirst'); return; }
  var btn = $('runBtn'); btn.disabled = true; $('status').textContent = t('working'); $('result').hidden = true;
  var job;
  if (tool.id === 'batch') {
    var zip = new JSZip(), type = opt('format'), pct = num('percent', 100), targetKB = num('targetKB', 0);
    job = state.files.reduce(function (chain, file, idx) {
      return chain.then(function () {
        $('status').textContent = (idx + 1) + ' / ' + state.files.length + ' — ' + file.name;
        return loadBitmap(file).then(function (bmp) {
          var d = C.resizeDims(bmp.width, bmp.height, { percent: pct });
          var c = makeCanvas(d.width, d.height);
          var ctx = c.getContext('2d');
          if (type === 'image/jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); }
          ctx.drawImage(bmp, 0, 0, d.width, d.height);
          if (targetKB > 0) return compressCanvas(c, type, targetKB * 1024).then(function (r) { return r.blob; });
          return canvasBlob(c, type, num('quality', 88) / 100);
        }).then(function (blob) { zip.file(C.changeExt(file.name, extFor(type)), blob); });
      });
    }, Promise.resolve()).then(function () { return zip.generateAsync({ type: 'blob' }); })
      .then(function (blob) { return { blob: blob, name: 'images-converted.zip', info: state.files.length + ' image(s) → ZIP (' + C.formatBytes(blob.size) + ')' }; });
  } else if (tool.id === 'ocr') {
    job = Tesseract.recognize(state.files[0], opt('ocrlang'), {
      logger: function (m) { if (m.status === 'recognizing text') $('status').textContent = 'OCR ' + Math.round(m.progress * 100) + '%'; }
    }).then(function (r) {
      var out = r.data.text.trim() || '(No text found in this image.)';
      return { blob: textBlob(out), name: C.changeExt(state.files[0].name, 'txt'), info: 'Text read from image', text: out };
    });
  } else if (tool.id === 'imgpdf') {
    job = window.PDFLib.PDFDocument.create().then(function (doc) {
      return state.files.reduce(function (chain, file) {
        return chain.then(function () {
          return loadBitmap(file).then(function (bmp) {
            var c = makeCanvas(bmp.width, bmp.height), ctx = c.getContext('2d');
            ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(bmp, 0, 0);
            return canvasBlob(c, 'image/jpeg', 0.92).then(function (b) { return b.arrayBuffer(); });
          }).then(function (buf) { return doc.embedJpg(buf); }).then(function (img) {
            var page = doc.addPage([img.width, img.height]);
            page.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
          });
        });
      }, Promise.resolve()).then(function () { return doc.save(); });
    }).then(function (bytes) {
      return { blob: new Blob([bytes], { type: 'application/pdf' }), name: 'images.pdf', info: state.files.length + ' image(s) → PDF' };
    });
  } else if (tool.id === 'zipmake') {
    var zip2 = new JSZip();
    state.files.forEach(function (f) { zip2.file(f.name, f); });
    job = zip2.generateAsync({ type: 'blob' }).then(function (blob) {
      return { blob: blob, name: 'files.zip', info: state.files.length + ' file(s) → ZIP (' + C.formatBytes(blob.size) + ')' };
    });
  } else if (tool.kind === 'image') job = imageTool(state.files[0], tool.id);
  else job = fileTool(state.files[0], tool.id);

  job.then(function (r) {
    if (r.blob && r.name) download(r.blob, r.name);
    var isImg = r.blob && /^image\//.test(r.blob.type);
    showResult(r.info, isImg ? r.blob : null, r.text);
    $('status').textContent = t('done');
  }).catch(function (err) {
    $('status').textContent = '⚠️ ' + (err && err.message ? err.message : 'Something went wrong with this file.');
  }).then(function () { btn.disabled = false; });
};

applyLang(); applyTheme();
