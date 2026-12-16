// Трасування завантаження з уповільненням CPU ×4 (як у Lighthouse mobile): де йде Style & Layout
import { chromium } from 'playwright';
import fs from 'fs';
const b = await chromium.launch({ channel: 'msedge' });
const c = await b.newContext({ viewport: { width: 412, height: 823 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const p = await c.newPage();
const s = await c.newCDPSession(p);
await s.send('Emulation.setCPUThrottlingRate', { rate: +(process.env.RATE || 4) });
if (process.env.NOFONT) await p.route(/\.woff2/, (r) => r.abort());
if (process.env.NOCSS) await p.addInitScript((css) => { addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = css; document.head.append(s) }) }, process.env.NOCSS);
await b.startTracing(p, { categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'disabled-by-default-devtools.timeline.stack'] });
await p.goto(process.env.URL || 'http://localhost:5690/', { waitUntil: 'load' });
await p.waitForTimeout(9000);
const buf = await b.stopTracing();
await b.close();
const ev = JSON.parse(buf.toString()).traceEvents;
const t0 = Math.min(...ev.filter((e) => e.name === 'navigationStart' || e.name === 'TracingStartedInBrowser').map((e) => e.ts));
const bucket = {};
const stacks = {};
for (const e of ev) {
  if (e.ph !== 'X' || !['Layout', 'UpdateLayoutTree', 'RecalculateStyles', 'Paint', 'FunctionCall', 'TimerFire', 'FireAnimationFrame'].includes(e.name)) continue;
  const k = Math.floor((e.ts - t0) / 1e6);
  bucket[k] ??= {};
  bucket[k][e.name] = (bucket[k][e.name] || 0) + e.dur / 1000;
  if (e.name === 'Layout' || e.name === 'UpdateLayoutTree') {
    const st = (e.args?.beginData?.stackTrace || []).slice(0, 3).map((f) => `${f.functionName}@${f.url.split('/').pop()}:${f.lineNumber}`).join(' < ') || '(no js)';
    stacks[e.name + ' ' + st] = (stacks[e.name + ' ' + st] || 0) + e.dur / 1000;
  }
}
const big = ev.filter((e) => e.ph === "X" && (e.name === "Layout" || e.name === "UpdateLayoutTree") && e.dur > 40000).map((e) => [e.name, Math.round((e.ts - t0) / 1000), Math.round(e.dur / 1000), e.args?.beginData?.dirtyObjects, e.args?.beginData?.totalObjects, e.args?.elementCount]);
console.log("big", JSON.stringify(big));
for (const [k, v] of Object.entries(bucket)) console.log(k + 's', Object.entries(v).map(([n, d]) => n + ':' + Math.round(d)).join(' '));
console.log('--- top stacks');
Object.entries(stacks).sort((a, b) => b[1] - a[1]).slice(0, 14).forEach(([k, v]) => console.log(Math.round(v), k));
