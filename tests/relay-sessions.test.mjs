// A new password signs out the account's older sessions. Fake storage and a fake sign-in service only.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const src = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '_tools', 'ovel-relay.js');
const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'relay-')), 'relay.mjs');
fs.copyFileSync(src, tmp);
const worker = (await import(pathToFileURL(tmp))).default;

const DAY = 864e5, T0 = Date.parse('2027-02-01T12:00:00Z');
let now = T0, accounts;
const RealDate = Date;
globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [now])); } static now() { return now; } };
globalThis.fetch = async (url, init) => {
  const u = String(url);
  if (u.startsWith('https://oauth2.googleapis.com/tokeninfo')) {
    const email = decodeURIComponent(u.split('id_token=')[1]);
    return Response.json({ aud: GOOGLE, iss: 'accounts.google.com', email, email_verified: 'true', exp: String(now / 1000 + 600) });
  }
  const b = JSON.parse(init.body);
  if (u.includes(':signInWithPassword')) {
    const a = accounts[b.email];
    return a && a.password === b.password ? Response.json({ idToken: b.email }) : Response.json({ error: { message: 'INVALID_LOGIN_CREDENTIALS' } }, { status: 400 });
  }
  if (u.includes(':signInWithEmailLink')) return Response.json({ localId: 'x', email: b.email, idToken: b.email });
  if (u.includes(':lookup')) return Response.json({ users: [{ emailVerified: true, passwordUpdatedAt: accounts[b.idToken].changed }] });
  return Response.json({});
};
const GOOGLE = fs.readFileSync(src, 'utf8').match(/GOOGLE_CLIENT_ID = "([^"]+)"/)[1];
const A = 'a@example.com', B = 'b@example.com';
const setup = (over = {}) => {
  now = T0;
  accounts = { [A]: { password: 'old-password', changed: T0 - 90 * DAY }, [B]: { password: 'b-password', changed: T0 - 90 * DAY } };
  const m = new Map();
  return { ANTHROPIC_API_KEY: 'test', FIREBASE_API_KEY: 'test', LIMITS: { m, get: async (k) => m.get(k) ?? null, put: async (k, v) => { m.set(k, v); }, delete: async (k) => { m.delete(k); }, ...over } };
};
const post = async (env, body) => {
  const r = await worker.fetch(new Request('https://relay.test/', { method: 'POST', headers: { Origin: 'https://ovelani.com', 'content-type': 'application/json', 'CF-Connecting-IP': '1.2.3.4' }, body: JSON.stringify(body) }), env, {});
  return { status: r.status, j: await r.json() };
};
const signIn = async (env, email, password) => (await post(env, { task: 'email_pw', mode: 'signin', email, password })).j.session;
const works = async (env, session) => (await post(env, { task: 'sync_get', session })).status;
const reset = (email, password) => { now += 60e3; accounts[email] = { password, changed: now }; now += 60e3; };

test('signing in with a changed password ends the older sessions, and only that account\'s', async () => {
  const env = setup();
  const one = await signIn(env, A, 'old-password'), two = await signIn(env, A, 'old-password'), other = await signIn(env, B, 'b-password');
  assert.equal(await works(env, one), 200); assert.equal(await works(env, two), 200);
  reset(A, 'new-password');
  const fresh = await signIn(env, A, 'new-password');
  assert.equal(await works(env, fresh), 200);
  assert.equal(await works(env, one), 401); assert.equal(await works(env, two), 401);
  assert.equal(await works(env, other), 200);
  const put = await post(env, { task: 'sync_put', session: one, data: { x: 1 } });
  assert.equal(put.status, 401); assert.equal(put.j.error, 'signed_out');
});
test('signing in on a second device without a password change keeps both signed in', async () => {
  const env = setup(), one = await signIn(env, A, 'old-password');
  now += DAY; const two = await signIn(env, A, 'old-password');
  assert.equal(await works(env, one), 200); assert.equal(await works(env, two), 200);
});
test('a changed password also ends older Google and email-link sessions, and an email-link sign-in applies it', async () => {
  const env = setup();
  const google = (await post(env, { task: 'auth', credential: A })).j.session;
  assert.equal(await works(env, google), 200);
  reset(A, 'new-password');
  const link = (await post(env, { task: 'email_finish', email: A, oobCode: 'c' })).j.session;
  assert.equal(await works(env, link), 200); assert.equal(await works(env, google), 401);
});
test('a storage hiccup on the check does not sign people out', async () => {
  const env = setup(), s = await signIn(env, A, 'old-password'), get = env.LIMITS.get;
  env.LIMITS.get = async (k) => { if (k.startsWith('pwat:')) throw new Error('storage down'); return get(k); };
  assert.equal(await works(env, s), 200);
});
test('one failed save of the change time is tried again', async () => {
  const env = setup(), old = await signIn(env, A, 'old-password'), put = env.LIMITS.put;
  let failed = 0; env.LIMITS.put = async (k, v) => { if (k.startsWith('pwat:') && !failed++) throw new Error('storage blip'); return put(k, v); };
  reset(A, 'new-password'); await signIn(env, A, 'new-password');
  assert.equal(failed, 2); assert.equal(await works(env, old), 401);
});
