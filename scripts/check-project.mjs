import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const www = path.join(root, 'www');
const fail = message => { console.error('FAIL:', message); process.exitCode = 1; };
const pass = message => console.log('PASS:', message);

const engineFiles = [
  'js/engine/01-renderer.js', 'js/engine/02-vehicle-models.js',
  'js/engine/03-tracks-and-world.js', 'js/engine/04-vehicle-physics-and-ai.js',
  'js/engine/05-race-director.js', 'js/engine/06-hud-audio-runtime.js',
  'js/engine/07-menu-and-garage.js', 'js/features/progression.js',
  'js/features/home-screen.js', 'js/register-sw.js'
];
for (const relative of [...engineFiles, 'sw.js']) {
  const file = path.join(www, relative);
  if (!fs.existsSync(file)) { fail(`missing runtime file ${relative}`); continue; }
  const check = spawnSync(process.execPath, ['--check', file], { encoding:'utf8' });
  if (check.status !== 0) fail(`${relative} syntax error: ${check.stderr}`);
  else pass(`${relative} parses`);
}

// Classic script files share one global lexical environment in the browser.
// Parse them as one source too, catching duplicate top-level declarations.
const combinedSource = engineFiles.map(relative => fs.readFileSync(path.join(www, relative), 'utf8')).join('\n');
const combinedCheck = spawnSync(process.execPath, ['--check', '-'], { input: combinedSource, encoding:'utf8' });
if (combinedCheck.status !== 0) fail(`combined runtime declaration/syntax error: ${combinedCheck.stderr}`);
else pass('combined classic-script runtime has no duplicate declarations');

const html = fs.readFileSync(path.join(www,'index.html'),'utf8');
const scriptOrder = [...html.matchAll(/<script defer src="([^"]+)"/g)].map(m=>m[1]);
const expected = engineFiles;
if (JSON.stringify(scriptOrder) !== JSON.stringify(expected)) fail('runtime script order differs from the documented dependency order');
else pass('runtime script order is stable');
if (/https?:\/\/(?:fonts\.googleapis\.com|fonts\.gstatic\.com)/i.test(html + fs.readFileSync(path.join(www,'css','game.css'),'utf8'))) fail('remote font dependency remains');
else pass('no remote Google Fonts dependency');
if (!html.includes('css/game.css') || !html.includes('css/home.css')) fail('external stylesheet links are incomplete');
else pass('external stylesheets are linked');

// Every local source/href in the app shell must resolve to a packaged file.
let localRefsOk = true;
for (const match of html.matchAll(/(?:src|href)=\"([^\"]+)\"/g)) {
  const target = match[1];
  if (/^(?:[a-z]+:|#|data:)/i.test(target)) continue;
  if (!fs.existsSync(path.join(www, target))) { fail(`index.html references missing local asset ${target}`); localRefsOk = false; }
}
if (localRefsOk) pass('all local app-shell references resolve');

const manifest = JSON.parse(fs.readFileSync(path.join(www,'manifest.webmanifest'),'utf8'));
if (manifest.name !== 'Bloody Race — Redline Reborn') fail('manifest name is stale');
else pass('manifest metadata is current');
for (const icon of manifest.icons || []) {
  if (!fs.existsSync(path.join(www, icon.src))) fail(`manifest icon is missing: ${icon.src}`);
}

const sw = fs.readFileSync(path.join(www,'sw.js'),'utf8');
for (const file of [...expected, 'css/game.css', 'css/home.css']) {
  if (!sw.includes(`'${file}'`) && !sw.includes(`"${file}"`)) fail(`service worker does not cache ${file}`);
}
if (!sw.includes('bloody-race-v4.0.0')) fail('service-worker cache version is stale');
if (!sw.includes("key.startsWith('bloody-race-')")) fail('service worker must not delete unrelated origin caches');
if (!sw.includes("event.request.mode === 'navigate'")) fail('offline fallback must be limited to navigation requests');
if (!process.exitCode) pass('service-worker cache is versioned and scoped to this app');

const feature = fs.readFileSync(path.join(www,'js','features','home-screen.js'),'utf8');
for (const term of ['home-screen','openContracts','openDriverRecord','ENTER WORLD TOUR','CUSTOMISE VEHICLE']) {
  if (!feature.includes(term)) fail(`home screen is missing ${term}`);
}
const progression = fs.readFileSync(path.join(www,'js','features','progression.js'),'utf8');
for (const term of ['BR_SAVE_KEY','brLevelForXp','brActiveContracts','brUpdateContracts','showResults = function']) {
  if (!progression.includes(term)) fail(`progression layer is missing ${term}`);
}
if (process.exitCode) process.exit(process.exitCode);
pass('feature entry points present');
console.log('Bloody Race 4.0 static checks complete.');
