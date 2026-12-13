#!/usr/bin/env node
/* GOLD STAR HEROES — tools/assemble.js
 * Validates the 5 src modules (node --check), rejects external src/href/url()/import, escapes <\/script>,
 * and bundles tools/template.html + src/*.js into a single offline index.html (strict CSP, zero external assets).
 * Usage: node tools/assemble.js [--out path]
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const ORDER = ['src/game-data.js', 'src/pixel-art.js', 'src/copy-audio.js', 'src/sim-engine.js', 'src/ui-app.js'];
const outIdx = process.argv.indexOf('--out');
const OUT = outIdx > 0 ? path.resolve(process.argv[outIdx + 1]) : path.join(ROOT, 'index.html');
const srcRoot = (() => { const i = process.argv.indexOf('--src'); return i > 0 ? path.resolve(process.argv[i + 1]) : ROOT; })();

const errors = [];
function fail(msg) { errors.push(msg); }
const EXTERNAL = [
  /\b(?:src|href)\s*=\s*["']?\s*(?:https?:)?\/\//i,
  /url\(\s*["']?\s*(?:https?:)?\/\//i,
  /@import\s/i,
  /^\s*import\s.+from\s+["']/m,
  /^\s*export\s+(?:default|const|function|var|let|class)\b/m,
  /\bimportScripts\s*\(/,
  /\bfetch\s*\(\s*["'](?:https?:)?\/\//i,
  /new\s+WebSocket\s*\(/,
  /XMLHttpRequest/
];

const tplPath = path.join(ROOT, 'tools/template.html');
if (!fs.existsSync(tplPath)) fail('missing tools/template.html');
const tpl = fs.existsSync(tplPath) ? fs.readFileSync(tplPath, 'utf8') : '';
if (tpl && !tpl.includes('<!--GSH_SCRIPTS-->')) fail('template missing <!--GSH_SCRIPTS--> placeholder');
for (const re of EXTERNAL.slice(0, 3)) if (re.test(tpl)) fail('template contains an external reference: ' + re);

const parts = [];
for (const rel of ORDER) {
  const p = path.join(srcRoot, rel);
  if (!fs.existsSync(p)) { fail('missing ' + rel); continue; }
  try { execFileSync(process.execPath, ['--check', p], { stdio: 'pipe' }); }
  catch (e) { fail('syntax error in ' + rel + ':\n' + String(e.stderr || e.message)); continue; }
  let code = fs.readFileSync(p, 'utf8');
  for (const re of EXTERNAL) if (re.test(code)) fail(rel + ' contains a forbidden external/module reference: ' + re);
  code = code.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--');
  parts.push('<script data-module="' + rel + '">\n' + code + '\n<\/script>');
}
if (errors.length) { console.error('✖ assemble failed:\n - ' + errors.join('\n - ')); process.exit(1); }

const html = tpl.replace('<!--GSH_SCRIPTS-->', () => parts.join('\n'));
// final guard: no external URLs anywhere in attributes
const extAttr = html.match(/\s(?:src|href)\s*=\s*["'](?!data:|#|blob:)[^"']+["']/gi);
if (extAttr) { console.error('✖ external src/href found in output: ' + extAttr.slice(0, 5).join(', ')); process.exit(1); }
fs.writeFileSync(OUT, html);
console.log('✔ assembled ' + path.relative(process.cwd(), OUT) + ' (' + (Buffer.byteLength(html) / 1024).toFixed(1) + ' KB, ' + parts.length + ' modules)');
