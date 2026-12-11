import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import preview from '../vite.config.mjs';
const deployment=JSON.parse(await readFile(new URL('../vercel.json',import.meta.url),'utf8'));
const headers=Object.fromEntries(deployment.headers.find(rule=>rule.source==='/(.*)').headers.map(h=>[h.key,h.value]));
test('preview usa exactamente las cabeceras generales preparadas para Vercel y conserva controles de workers',()=>{
 assert.deepEqual(preview.preview.headers,headers);assert.equal(headers['X-Frame-Options'],'DENY');assert.equal(headers['X-Content-Type-Options'],'nosniff');assert.equal(headers['Referrer-Policy'],'no-referrer');for(const path of ['/sw.js','/series-alerts/worker.js'])assert.ok(deployment.headers.find(rule=>rule.source===path).headers.some(h=>h.key==='Cache-Control'&&h.value==='no-cache'));
});
test('política restringe JavaScript y conexiones sin activar envío de reportes o permisos de sensores',()=>{
 const policy=headers['Content-Security-Policy'];const rules=Object.fromEntries(policy.split(';').map(s=>s.trim().split(/\s+/)).filter(s=>s[0]).map(([key,...value])=>[key,value]));assert.deepEqual(rules['script-src'],["'self'"]);assert.deepEqual(rules['connect-src'],["'self'"]);assert.deepEqual(rules['font-src'],["'self'"]);assert.deepEqual(rules['style-src'],["'self'","'unsafe-inline'"]);for(const key of ['object-src','base-uri','frame-ancestors','frame-src','script-src-attr'])assert.deepEqual(rules[key],["'none'"]);assert.deepEqual(rules['worker-src'],["'self'"]);assert.ok(!rules['report-uri']&&!rules['report-to']);assert.equal(headers['Permissions-Policy'],'camera=(), microphone=(), geolocation=()');
});
