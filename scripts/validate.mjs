// data/data.json 형식과 신선도 검사. 문제가 있으면 종료 코드 1.
import { readFileSync } from 'node:fs';

export function validate(D, { today = new Date() } = {}) {
  const err = [], warn = [];
  const need = (cond, msg) => { if (!cond) err.push(msg); };
  const num = v => typeof v === 'number' && Number.isFinite(v);

  need(D.meta && /^\d{4}-\d{2}-\d{2}$/.test(D.meta.updated || ''), 'meta.updated는 YYYY-MM-DD 형식이어야 해요');
  need(D.meta && D.meta.disclosure, 'meta.disclosure(예: 2026년 3분기 공시)가 필요해요');
  need(D.safeRate && num(D.safeRate.value), 'safeRate.value는 숫자여야 해요');

  (D.assets || []).forEach((a, i) => {
    need(a.n && Array.isArray(a.w) && a.w.length, `assets[${i}] 이름과 기간 자료(w)가 필요해요`);
    let prev = 0;
    (a.w || []).forEach((w, j) => {
      need(Array.isArray(w) && num(w[0]) && num(w[1]) && typeof w[2] === 'string', `assets[${i}].w[${j}]는 [기간, 연평균%, 설명]이어야 해요`);
      need(w[0] > prev, `assets[${i}].w는 기간이 짧은 것부터 오름차순이어야 해요`);
      prev = w[0];
      if (num(w[1]) && (w[1] < -20 || w[1] > 40)) warn.push(`assets[${i}] ${a.n} 연평균 ${w[1]}%는 범위를 벗어나 보여요`);
    });
  });

  const pf = D.portfolio || {};
  need(Array.isArray(pf.assets) && pf.assets.length, 'portfolio.assets가 필요해요');
  need(Array.isArray(pf.corr) && pf.corr.length === (pf.assets || []).length, 'portfolio.corr 크기가 자산 수와 같아야 해요');
  (pf.corr || []).forEach((row, i) => row.forEach((v, j) => need(Math.abs(v - pf.corr[j][i]) < 1e-9, `corr[${i}][${j}]가 대칭이 아니에요`)));
  Object.entries(pf.presets || {}).forEach(([k, o]) => {
    const tot = Object.values(o).reduce((a, b) => a + b, 0);
    const risk = Object.entries(o).filter(([id]) => (pf.assets.find(a => a.id === id) || {}).risk).reduce((a, [, v]) => a + v, 0);
    need(tot === 100, `프리셋 "${k}" 합계가 ${tot}%예요`);
    need(risk <= 70, `프리셋 "${k}" 위험자산이 ${risk}%로 70%를 넘어요`);
  });

  (D.brokers?.list || []).forEach((b, i) => {
    need(b.n && Array.isArray(b.tags), `brokers.list[${i}] 이름과 tags가 필요해요`);
    if (b.fee !== undefined) need(num(b.fee) && b.fee > 0 && b.fee < 2, `brokers.list[${i}] ${b.n} fee가 이상해요`);
  });

  Object.entries(D.defaultOptions?.grades || {}).forEach(([k, g]) => {
    need(Array.isArray(g.rows) && g.rows.length, `디폴트옵션 ${k} rows가 비었어요`);
    (g.rows || []).forEach((r, i) => need(r.length === 4 && num(r[2]) && (r[3] === null || num(r[3])), `디폴트옵션 ${k} ${i + 1}번째 행 형식 오류`));
  });

  if (D.meta?.nextReview) {
    const due = new Date(D.meta.nextReview + 'T00:00:00+09:00');
    if (today > due) warn.push(`갱신 예정일(${D.meta.nextReview})이 지났어요. 새 분기 공시를 반영하세요.`);
  }
  return { err, warn };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const D = JSON.parse(readFileSync(new URL('../data/data.json', import.meta.url), 'utf8'));
  const { err, warn } = validate(D);
  warn.forEach(w => console.warn('경고:', w));
  err.forEach(e => console.error('오류:', e));
  if (err.length) process.exit(1);
  console.log('data.json 검사 통과');
}
