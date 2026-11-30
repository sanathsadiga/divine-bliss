const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync('dist/index.html', 'utf8');
const js = fs.readFileSync('dist/app.js', 'utf8');
const kn = vm.runInNewContext(js.slice(0, js.indexOf('const english')) + ';kn');
const keys = [...html.matchAll(/data-(?:t|placeholder)="([^"]+)"/g)].map(x => x[1]);
const missing = keys.filter(k => !kn[k]);
if (missing.length) throw Error('Missing translations: ' + missing.join(','));
for (const file of ['style.css', 'mobile.css', 'premium.css', 'app.js']) {
  if (!fs.statSync('dist/' + file).size) throw Error('Empty site file ' + file);
}
const css = ['style.css', 'mobile.css', 'premium.css'].map(file => fs.readFileSync('dist/' + file, 'utf8')).join('\n');
const media = new Set([...html.matchAll(/\b(?:src|poster)="(media\/[^"]+)"/g), ...css.matchAll(/\burl\(["']?(media\/[^"')]+)["']?\)/g)].map(match => match[1]));
for (const file of media) {
  if (!fs.statSync('dist/' + file).size) throw Error('Empty media file ' + file);
}
const ids = new Set([...html.matchAll(/id="([^"]+)"/g)].map(x => x[1]));
for (const match of html.matchAll(/href="#([^"]+)"/g)) if (!ids.has(match[1])) throw Error('Missing anchor ' + match[1]);
const whatsapp = html.match(/class="whatsapp" href="(https:\/\/wa\.me\/\d+)"/)?.[1];
if (!whatsapp || !js.includes(whatsapp + '?text=') || !js.includes('encodeURIComponent(message)')) throw Error('WhatsApp destination or encoding missing');
console.log(`PASS: ${keys.length} translated bindings, internal anchors, local assets, and WhatsApp destination. JavaScript syntax checked separately.`);
