// AI spending limits and the self-check link, with fake storage and a fake AI. Never calls the real ones.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const src = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '_tools', 'ovel-relay.js');
const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'relay-')), 'relay.mjs');
fs.copyFileSync(src, tmp);
let ai = [];
globalThis.fetch = async (url, init) => {
  if (String(url).startsWith('https://api.anthropic.com/')) {
    ai.push(JSON.parse(init.body));
    return Response.json({ content: [{ type: 'text', text: 'Hello there' }], stop_reason: 'end_turn' });
  }
  return new Response('', { status: 404 });
};
const load = async () => { ai = []; return (await import(pathToFileURL(tmp) + '?' + Math.random())).default; };
const kv = (over = {}) => {
  const m = new Map();
  return { m, get: async (k) => m.get(k) ?? null, put: async (k, v) => { m.set(k, v); }, delete: async (k) => { m.delete(k); }, ...over };
};
const down = async () => { throw new Error('storage down'); };
const env = (LIMITS, more = {}) => ({ ANTHROPIC_API_KEY: 'test', LIMITS, ...more });
const chat = (w, e) => w.fetch(new Request('https://relay.test/', {
  method: 'POST', headers: { Origin: 'https://cuccioandco.com', 'content-type': 'application/json', 'CF-Connecting-IP': '1.2.3.4' },
  body: JSON.stringify({ task: 'chat', site: 'cuccio', messages: [{ role: 'user', content: 'What templates do you sell?' }] }),
}), e, {});
const cron = async (w, e) => { let p; await w.scheduled({}, e, { waitUntil: (x) => { p = x; } }); await p; };
const at = async (iso, fn) => { const D = Date; globalThis.Date = class extends D { constructor(...a) { super(...(a.length ? a : [iso])); } static now() { return D.parse(iso); } }; try { return await fn(); } finally { globalThis.Date = D; } };

test('chat works and counts when storage works', async () => {
  const w = await load(), s = kv(); const r = await chat(w, env(s));
  assert.equal(r.status, 200); assert.equal(ai.length, 1);
  assert.ok([...s.m.keys()].some((k) => k.startsWith('callchat:')));
});
test('visitor and site-wide caps stop the AI call', async () => {
  let w = await load(), e = env(kv(), { CHAT_IP_CAP: '1' });
  await chat(w, e); let r = await chat(w, e);
  assert.equal(r.status, 429); assert.equal((await r.json()).error, 'limit_user'); assert.equal(ai.length, 1);
  w = await load(); e = env(kv(), { DAILY_CAP: '1' });
  await chat(w, e); r = await chat(w, e);
  assert.equal((await r.json()).error, 'limit_daily'); assert.equal(ai.length, 1);
});
test('no storage or a failed read means no AI call', async () => {
  for (const s of [undefined, kv({ get: down })]) {
    const w = await load(), r = await chat(w, env(s));
    assert.equal(r.status, 503); assert.equal((await r.json()).error, 'busy'); assert.equal(ai.length, 0);
  }
});
test('failed writes allow only a small number of calls', async () => {
  const w = await load(), e = env(kv({ put: down }));
  let last; for (let i = 0; i < 30; i++) last = await chat(w, e);
  assert.equal(ai.length, 20); assert.equal(last.status, 503);
});
test('the public self-check link never calls the AI', async () => {
  const w = await load(), s = kv(), get = () => w.fetch(new Request('https://relay.test/selfcheck'), env(s), {});
  assert.equal((await get()).status, 404);
  s.m.set('selfcheck:last', JSON.stringify({ ran: '2026-01-01T00:00:00Z', answers: [] }));
  const j = await (await get()).json();
  assert.equal(j.cached, true); assert.equal(ai.length, 0);
});
test('the scheduled self-check runs once on the 7th, and not if it cannot be marked', async () => {
  const w = await load(), s = kv();
  await at('2027-01-06T15:00:00Z', () => cron(w, env(s))); assert.equal(ai.length, 0);
  await at('2027-01-07T15:00:00Z', () => cron(w, env(s))); assert.equal(ai.length, 12);
  assert.ok(s.m.get('selfcheck:last'));
  await at('2027-01-07T15:30:00Z', () => cron(w, env(s))); assert.equal(ai.length, 12);
  // The page sweep that runs instead may fail without storage; only the paid calls matter here.
  await at('2027-01-07T15:00:00Z', () => cron(w, env(kv({ put: down }))).catch(() => {})); assert.equal(ai.length, 12);
});
test('the Start 2027 offer leaves the Cuccio helper after December 31', async () => {
  for (const [iso, has] of [['2026-12-31T20:00:00Z', true], ['2027-01-01T06:00:00Z', false]]) {
    const w = await load(); await at(iso, () => chat(w, env(kv())));
    assert.equal(/Start 2027 Bundle/.test(ai[0].system[0].text), has, iso);
  }
});

test('unknown origins cannot preflight or POST; owner statistics cannot be read by GET', async () => {
  const w = await load(), e = env(kv());
  const origin = 'https://outside.example';
  let r = await w.fetch(new Request('https://relay.test/', {method:'OPTIONS',headers:{Origin:origin}}),e);
  assert.equal(r.status,403); assert.equal(r.headers.get('access-control-allow-origin'),null);
  r = await w.fetch(new Request('https://relay.test/', {method:'OPTIONS',headers:{Origin:'https://cuccioandco.com'}}),e);
  assert.equal(r.status,204); assert.equal(r.headers.get('access-control-allow-origin'),'https://cuccioandco.com');
  r=await w.fetch(new Request('https://relay.test/stats'),e);
  assert.equal(r.status,403); assert.equal(r.headers.get('cache-control'),'no-store');
  assert.equal(ai.length,0);
});
test('malformed, non-JSON and oversized requests are rejected before any paid call', async () => {
  const w=await load(), e=env(kv());
  const post=(body,type='application/json',extra={})=>w.fetch(new Request('https://relay.test/',{method:'POST',headers:{Origin:'https://cuccioandco.com','Content-Type':type,...extra},body}),e);
  for(const bad of ['null','[]','{"broken"']) assert.equal((await post(bad)).status,400);
  assert.equal((await post('{}','text/plain')).status,415);
  assert.equal((await post('{}','application/json',{'Content-Length':'1048577'})).status,413);
  assert.equal((await post(JSON.stringify({task:'chat',message:'x'.repeat(1048576)}))).status,413);
  assert.equal(ai.length,0);
});
test('relay responses with successful chat are not cacheable', async () => {
  const w=await load(), res=await chat(w,env(kv()));
  assert.equal(res.status,200); assert.equal(res.headers.get('cache-control'),'no-store');
  assert.equal(res.headers.get('x-content-type-options'),'nosniff');
});
