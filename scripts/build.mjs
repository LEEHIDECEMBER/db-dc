// src/ + data/data.json → www/ (웹 배포와 Capacitor 앱이 함께 쓰는 결과물)
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync, existsSync } from 'node:fs';
import { validate } from './validate.mjs';

const root = new URL('../', import.meta.url);
const P = p => new URL(p, root);

const D = JSON.parse(readFileSync(P('data/data.json'), 'utf8'));
const { err, warn } = validate(D);
warn.forEach(w => console.warn('경고:', w));
if (err.length) { err.forEach(e => console.error('오류:', e)); process.exit(1); }

const cfg = existsSync(P('app.config.json')) ? JSON.parse(readFileSync(P('app.config.json'), 'utf8')) : {};
const dataUrl = process.env.DBDC_DATA_URL ?? cfg.dataUrl ?? '';

let html = readFileSync(P('src/index.html'), 'utf8');
const seed = JSON.stringify(D).replace(/</g, '\\u003c');
if (!html.includes('/*SEED*/') || !html.includes('/*DATA_URL*/')) { console.error('src/index.html에 자리표시자가 없어요'); process.exit(1); }
html = html.replace('/*SEED*/', seed).replace('/*DATA_URL*/', dataUrl.replace(/'/g, ''));

rmSync(P('www'), { recursive: true, force: true });
mkdirSync(P('www'), { recursive: true });
cpSync(P('src/static'), P('www'), { recursive: true });
writeFileSync(P('www/index.html'), html);
writeFileSync(P('www/data.json'), JSON.stringify(D));
const sw = readFileSync(P('www/sw.js'), 'utf8').replace('__VERSION__', D.meta.version || D.meta.updated);
writeFileSync(P('www/sw.js'), sw);

console.log(`www/ 생성 완료 · 데이터 ${D.meta.disclosure} (${D.meta.updated}) · 원격 데이터 URL: ${dataUrl || '(없음, 앱에 들어있는 값 사용)'}`);
