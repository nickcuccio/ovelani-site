const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');

function getFunction(file, name, next, globals = {}) {
  const text = fs.readFileSync(path.join(root, file), 'utf8');
  const start = text.indexOf('function ' + name + '(');
  const end = text.indexOf('function ' + next + '(', start + 1);
  assert.ok(start >= 0 && end > start, file + ': missing function');
  return vm.runInNewContext(text.slice(start, end) + '\n' + name, { URL, ...globals });
}

for (const [file, next, lang] of [
  ['ovel-chat.js', 'addCopy', 'en'],
  ['app/index.html', 'store', 'en'],
  ['es/app/index.html', 'store', 'es']
]) {
  test(file + ' only links verified destinations and escapes text', () => {
    const link = getFunction(file, 'linkify', next, { T: { buy: 'Buy securely' }, C: { lang } });
    assert.match(link('Try /get-started'), /href="\/get-started"/);
    assert.match(link('https://ovelani.com/?a=1&b=2'), /href="https:\/\/ovelani\.com\/\?a=1&amp;b=2"/);
    assert.match(link('https://www.ovelani.com/'), /<a href=/);
    assert.match(link('https://buy.stripe.com/example'), lang === 'es' ? /Pagar de forma segura/ : /Buy securely/);
    for (const url of ['https://ovelani.com.example.test/', 'https://ovelani.com@outside.test/', '//outside.test/', 'http://ovelani.com/', 'https://ovelani.com:8443/', 'https://outside.test/']) {
      assert.doesNotMatch(link(url), /<a\b/, url);
    }
    assert.doesNotMatch(link('https://ovelani.com/ https://%'), /href="https:\/\/ovelani\.com\/"[^]*href=/);
    assert.equal(link('<img src=x>'), '&lt;img src=x&gt;');
    const quoted = link('https://ovelani.com/"quoted"');
    assert.match(quoted, /<\/a>&quot;quoted&quot;/);
  });
}
