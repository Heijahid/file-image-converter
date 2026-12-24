'use strict';
const assert = require('assert');
const C = require('../js/core.js');
let n = 0; const ok = (name, fn) => { fn(); n++; console.log('ok -', name); };

ok('formatBytes', () => { assert.strictEqual(C.formatBytes(512), '512 B'); assert.strictEqual(C.formatBytes(2048), '2.0 KB'); assert.strictEqual(C.formatBytes(5 * 1024 * 1024), '5.0 MB'); });
ok('resize percent', () => assert.deepStrictEqual(C.resizeDims(2000, 1000, { percent: 25 }), { width: 500, height: 250 }));
ok('resize width keeps aspect', () => assert.deepStrictEqual(C.resizeDims(2000, 1000, { width: 800 }), { width: 800, height: 400 }));
ok('csv parse quotes', () => assert.deepStrictEqual(C.parseCSV('a,b\n"x,y","he said ""hi"""'), [['a', 'b'], ['x,y', 'he said "hi"']]));
ok('csv to objects', () => assert.deepStrictEqual(C.csvToObjects('name,age\nRahim,20'), [{ name: 'Rahim', age: '20' }]));
ok('objects to csv roundtrip', () => {
  const csv = C.objectsToCSV([{ a: '1,2', b: 'x' }, { a: '3', b: 'y"z' }]);
  assert.deepStrictEqual(C.csvToObjects(csv), [{ a: '1,2', b: 'x' }, { a: '3', b: 'y"z' }]);
});
ok('md to html', () => {
  const h = C.mdToHtml('# Title\n\nHello **bold** and [link](https://example.com)\n\n- one\n- two');
  assert.ok(h.includes('<h1>Title</h1>') && h.includes('<strong>bold</strong>') && h.includes('<li>one</li>'));
});
ok('md escapes html', () => assert.ok(C.mdToHtml('<script>x</script>').includes('&lt;script&gt;')));
ok('html to text', () => assert.strictEqual(C.htmlToText('<p>Hello<br>world</p><script>bad()</script>'), 'Hello\nworld'));
ok('changeExt', () => { assert.strictEqual(C.changeExt('photo.final.png', 'jpg'), 'photo.final.jpg'); assert.strictEqual(C.changeExt('a.txt', '.py'), 'a.py'); });
ok('line endings', () => assert.strictEqual(C.convertLineEndings('a\r\nb', 'lf'), 'a\nb'));
ok('wrapText', () => { const lines = C.wrapText('one two three four five', 7); assert.ok(lines.every(l => l.length <= 7)); });
ok('searchQuality finds under target', async () => {});
(async () => {
  const best = await C.searchQuality(q => Promise.resolve(Math.round(q * 100000)), 30000);
  assert.ok(best && best.size <= 30000 && best.quality > 0.2, JSON.stringify(best));
  n++; console.log('ok - searchQuality async');
  const none = await C.searchQuality(() => Promise.resolve(999999), 1000);
  assert.strictEqual(none, null); n++; console.log('ok - searchQuality impossible target');
  console.log('\n' + n + ' tests passed');
})().catch(e => { console.error(e); process.exit(1); });
