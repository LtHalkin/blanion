'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { blankState, appendAudit, verifyChain } = require('../lib/state');
const { createApp } = require('../lib/core');

function setup() {
  const db = blankState(); const idx = new Map();
  const store = { get db() { return db; }, save() {}, flush() {}, touch() {}, audit: (a, b, c, d) => appendAudit(db, a, b, c, d), verifyAudit: () => verifyChain(db), addSubmission(s) { s.id = 's_' + (idx.size + 1); db.submissions.push(s); idx.set(s.id, s); return s; }, getSubmission: id => idx.get(id) };
  const app = createApp({ store, adminPassword: 'pw', sleep: async () => {} });
  let n = 0;
  const call = (method, path, body, ip) => app.handle({ method, headers: {}, ip: ip || 'ip' + (n++), json: async () => body || {} }, new URL('http://x' + path));
  return { store, call };
}

test('endless info lists all 30 categories (16 + seven for Day 004 + seven for Day 007) with live bank sizes', async () => {
  const { call } = setup(); const r = (await call('GET', '/api/endless/info')).body;
  assert.equal(r.questions.length, 30); assert.ok(r.questions.every(q => q.known >= 3)); assert.equal(r.startLives, 3); assert.equal(r.tiers.length, 6);
});

test('answers resolve exactly like the daily game, with a rarity tier and points', async () => {
  const { call } = setup();
  let r = (await call('POST', '/api/endless/answer', { q: 1, answer: 'tolka' })).body;
  assert.equal(r.outcome, 'correct'); assert.equal(r.canonical, 'River Tolka'); assert.ok(r.points >= 10 && r.points <= 100); assert.ok(r.tier);
  r = (await call('POST', '/api/endless/answer', { q: 6, answer: 'Cruiserath' })).body;
  assert.equal(r.outcome, 'correct'); assert.equal(r.tier, 'one_in_blanion', 'a rare bank answer is a rare tier');
  assert.equal((await call('POST', '/api/endless/answer', { q: 7, answer: 'Castleknock' })).body.outcome, 'ambiguous');
  assert.ok((await call('POST', '/api/endless/answer', { q: 7, answer: 'Castleknock' })).body.options.length > 1);
  assert.equal((await call('POST', '/api/endless/answer', { q: 4, answer: 'Pizza Palace' })).body.outcome, 'unknown');
  assert.equal((await call('POST', '/api/endless/answer', { q: 6, answer: 'Dublin' })).body.outcome, 'wrong');
  assert.equal((await call('POST', '/api/endless/answer', { q: 6, answer: '' })).body.outcome, 'invalid');
  assert.equal((await call('POST', '/api/endless/answer', { q: 99, answer: 'x' })).code, 400);
});

test('tiers come from the latest finalised day when one exists', async () => {
  const { call, store } = setup();
  const a = store.db.answers.find(x => x.canonical === 'River Tolka');
  store.db.days[1] = { final: { total: { 1: 100 }, tiers: { 1: { [a.id]: 'deep_cut' } } } };
  assert.equal((await call('POST', '/api/endless/answer', { q: 1, answer: 'tolka' })).body.tier, 'deep_cut');
});

test('endless play leaves no trace in daily stats, players or scores', async () => {
  const { call, store } = setup();
  for (let i = 0; i < 5; i++) await call('POST', '/api/endless/answer', { q: 1, answer: 'tolka' });
  assert.equal(store.db.plays.length, 0); assert.equal(Object.keys(store.db.players).length, 0); assert.equal(store.db.submissions.length, 0);
});

test('suggestions go to review (never accepted), dedupe, and are rate-limited per IP', async () => {
  const { call, store } = setup();
  let r = (await call('POST', '/api/endless/suggest', { q: 4, answer: 'Totally New School' }, 'a')).body;
  assert.equal(r.ok, true); assert.equal(store.db.submissions.length, 1); assert.equal(store.db.submissions[0].status, 'pending');
  r = (await call('POST', '/api/endless/suggest', { q: 4, answer: 'totally new school' }, 'b')).body;
  assert.match(r.message, /waiting for review/); assert.equal(store.db.submissions.length, 1, 'no duplicate group member');
  r = (await call('POST', '/api/endless/suggest', { q: 1, answer: 'River Tolka' }, 'c')).body;
  assert.equal(r.ok, false, 'already-accepted answers are not queued');
  for (let i = 0; i < 15; i++) await call('POST', '/api/endless/suggest', { q: 5, answer: 'Place Number ' + i }, 'spam');
  assert.equal((await call('POST', '/api/endless/suggest', { q: 5, answer: 'One More Place' }, 'spam')).code, 429);
});

test('Day 002 exists, uses bank categories, and the admin day tester resolves answers without writing anything', async () => {
  const { call, store } = setup();
  const tok = (await call('POST', '/api/admin/login', { password: 'pw' })).body.token;
  const get = async path => { const app = createApp({ store, adminPassword: 'pw', sleep: async () => {} }); return app.handle({ method: 'GET', headers: { authorization: 'Bearer ' + tok }, ip: 'z', json: async () => ({}) }, new URL('http://x' + path)); };
  const post = async (path, body) => { const app = createApp({ store, adminPassword: 'pw', sleep: async () => {} }); return app.handle({ method: 'POST', headers: { authorization: 'Bearer ' + tok }, ip: 'z', json: async () => body }, new URL('http://x' + path)); };
  const pv = (await get('/api/admin/day/preview?day=2')).body;
  assert.equal(pv.questions.length, 7); assert.ok(pv.questions.every(q => q.known >= 5), 'every Day 002 question has a bank');
  const before = JSON.stringify(store.db.submissions) + store.db.plays.length;
  const hit = (await post('/api/admin/day/test', { day: 2, n: 4, answer: 'Kentucky Fried Chicken' })).body;
  assert.equal(hit.kind, 'match'); assert.equal(hit.canonical, 'KFC');
  assert.equal((await post('/api/admin/day/test', { day: 2, n: 4, answer: 'zzz nonsense place' })).body.kind, 'unknown');
  assert.equal(JSON.stringify(store.db.submissions) + store.db.plays.length, before, 'tester writes nothing');
});

test('a full Day 002 dive plays through the daily API using bank categories 8-16', async () => {
  const { call, store } = setup();
  const { addDays, dateKey } = require('../lib/util');
  store.db.meta.launchDate = addDays(dateKey(Date.now()), -1);   // so today is Day 002
  const st = (await call('GET', '/api/config')).body.today;
  assert.equal(st.day, 2);
  const start = (await call('POST', '/api/play/start', { nickname: 'T' }, 'p1')).body;
  let play = (await call('POST', '/api/play/begin', { playId: start.play.id }, 'p1')).body.play;
  const answers = ['The Twelfth Lock', 'St Brigid\'s Church', 'Dunnes', 'kfc', 'Ben Dunne Gym', 'JCMH', 'Castleknock Road'];
  for (let i = 0; i < 7; i++) {
    assert.equal(play.question.n, i + 1);
    const r = (await call('POST', '/api/play/answer', { playId: start.play.id, answer: answers[i] }, 'p1')).body;
    assert.equal(r.outcome, 'correct', answers[i] + ' -> ' + JSON.stringify(r.response || r));
    play = r.play;
    if (i < 6) play = (await call('POST', '/api/play/begin', { playId: start.play.id }, 'p1')).body.play;
  }
  assert.ok(play.done); assert.ok(play.score > 0); assert.deepEqual(play.responses.map(x => x.n), [1, 2, 3, 4, 5, 6, 7]);
});

test('Day 003 exists with seven answerable questions', async () => {
  const { call } = setup();
  const tok = (await call('POST', '/api/admin/login', { password: 'pw' })).body.token;
  const app = createApp({ store: { get db() { return require('../lib/state').blankState(); }, save() {}, touch() {}, flush() {}, audit() {} }, adminPassword: 'pw', sleep: async () => {} });
  const r = await app.handle({ method: 'GET', headers: { authorization: 'Bearer ' + tok }, ip: 'q', json: async () => ({}) }, new URL('http://x/api/admin/day/preview?day=3'));
  assert.equal(r.status || r.code || 200, 200);
  assert.equal(r.body.questions.length, 7); assert.ok(r.body.questions.every(q => q.known >= 5), JSON.stringify(r.body.questions.map(q => [q.category, q.known])));
});

test('moving the launch date reopens a day that was closed under the old date (live bug: Day 003 showed "closed")', async () => {
  const { applyLaunchDate } = require('../lib/state');
  const { addDays, dateKey } = require('../lib/util');
  const { store, call } = setup();
  const today = dateKey(Date.now());
  store.db.meta.launchDate = addDays(today, -14);                    // old launch: Day 003 was 12 days ago...
  await call('GET', '/api/config');                                  // ...so this finalises days 1-3
  assert.ok(store.db.days[3] && store.db.days[3].final, 'day 3 finalised under the old date');
  const moved = applyLaunchDate(store.db, addDays(today, -2));        // new launch: Day 003 is today
  assert.ok(moved.reopened.includes(3)); assert.ok(!moved.reopened.includes(1), 'day 1 (in the past) stays final');
  const t = (await call('GET', '/api/config')).body.today;
  assert.equal(t.day, 3); assert.equal(t.status, 'open'); assert.equal(t.open, true);
  assert.equal(applyLaunchDate(store.db, addDays(today, -2)), null, 'same date again is a no-op');
});

test('finalising a bank-category day (Day 002) records totals for the categories actually asked', async () => {
  const { store, call } = setup();
  const { addDays, dateKey } = require('../lib/util');
  store.db.meta.launchDate = addDays(dateKey(Date.now()), -1);
  const s = (await call('POST', '/api/play/start', { nickname: 'F' }, 'f1')).body;
  await call('POST', '/api/play/begin', { playId: s.play.id }, 'f1');
  await call('POST', '/api/play/answer', { playId: s.play.id, answer: 'The Twelfth Lock' }, 'f1');
  store.db.meta.launchDate = addDays(dateKey(Date.now()), -3);     // day 2 is now in the past -> auto-finalises
  await call('GET', '/api/config');
  assert.ok(store.db.days[2].final); assert.equal(store.db.days[2].final.total[8], 1, 'pubs (bank q8) counted');
});

test('a stale midnight auto-close is repaired even when the launch date is unchanged (live store already had the new date)', async () => {
  const { applyLaunchDate } = require('../lib/state');
  const { addDays, dateKey } = require('../lib/util');
  const { store, call } = setup();
  const launch = addDays(dateKey(Date.now()), -2);
  store.db.meta.launchDate = launch;
  store.db.days[3] = { final: { total: {}, tiers: {} }, finalizedAt: 1, finalizedBy: 'system' };   // left over from the old mapping
  store.db.days[2] = { final: { total: {}, tiers: {} }, finalizedAt: 1, finalizedBy: 'system' };   // genuinely over: stays
  const fixed = applyLaunchDate(store.db, launch);
  assert.deepEqual(fixed.reopened, [3]);
  assert.equal((await call('GET', '/api/config')).body.today.status, 'open');
  store.db.days[3] = { final: { total: {}, tiers: {} }, finalizedAt: 1, finalizedBy: 'admin' };    // an admin's manual close is respected
  assert.equal(applyLaunchDate(store.db, launch), null);
});

test('clarification: full official name wins over a lookalike, and tapping an option picks exactly that answer (live bug: stuck on "Too many clarifications")', async () => {
  const { addDays, dateKey } = require('../lib/util');
  const { store, call } = setup();
  store.db.meta.launchDate = addDays(dateKey(Date.now()), -2);       // Day 003 today: Q1 is schools (bank q4)
  store.db.answers.push({ id: 'a4-dupe', q: 4, canonical: 'Ccc', aliases: ['Castleknock Community College', 'Castleknock CC'], abbreviations: [], area: 'Castleknock', status: 'approved', prior: 0.01, sources: [] });
  const s = (await call('POST', '/api/play/start', { nickname: 'C' }, 'c1')).body;
  await call('POST', '/api/play/begin', { playId: s.play.id }, 'c1');
  const full = (await call('POST', '/api/play/answer', { playId: s.play.id, answer: 'Castleknock Community College' }, 'c1')).body;
  assert.equal(full.outcome, 'correct'); assert.equal(full.response.canonical, 'Castleknock Community College');

  // still-ambiguous text (shared alias, neither is the official name) -> choose by id, and the same text is not re-asked
  const E = require('../lib/engine');
  const idx = E.buildIndex(store.db.answers, 4);
  assert.equal(E.resolve(idx, 'Castleknock CC').kind, 'ambiguous');
  const r = E.resolveChoice(idx, 'Castleknock CC', 'a4-dupe');
  assert.equal(r.kind, 'match'); assert.equal(r.answer.id, 'a4-dupe');
  assert.equal(E.resolveChoice(idx, 'Castleknock CC', 'a4-not-an-option').kind, 'ambiguous', 'cannot pick an answer that was not offered');
});

test('Day 004: seven brand-new categories, each with a real answer list, abbreviations and no ambiguous names', async () => {
  const D = require('../lib/day001'), E = require('../lib/engine');
  const { addDays, dateKey } = require('../lib/util');
  const { store, call } = setup();
  assert.deepEqual(D.DAY4.map(x => x.q), [21, 17, 18, 19, 20, 22, 23]);
  assert.ok(D.DAY4.every(x => !D.DAY2.concat(D.DAY3).some(y => y.q === x.q)), 'none of these categories has been asked before');
  const accepted = store.db.answers.filter(a => E.accepted(a));
  for (const { q } of D.DAY4) {
    const list = accepted.filter(a => a.q === q);
    assert.ok(list.length >= 11, `q${q} has ${list.length} answers`);
    const idx = E.buildIndex(accepted, q);
    for (const a of list) {
      assert.ok(a.source && /^https:\/\//.test(a.source), `${a.canonical} has a source`);
      for (const nm of [a.canonical, ...(a.aliases || []), ...(a.abbreviations || [])]) {
        const r = E.resolve(idx, nm);
        assert.equal(r.kind, 'match', `q${q} "${nm}" -> ${r.kind}`); assert.equal(r.answer.id, a.id, `q${q} "${nm}" resolves to ${a.canonical}`);
      }
    }
  }
  const expect = { 21: { BOI: 'Bank of Ireland', PTSB: 'Permanent TSB', 'Allied Irish Bank': 'AIB', 'credit union': 'Community Credit Union' },
    17: { 'grafton barber': 'The Grafton Barber', 'peter marks': 'Peter Mark' }, 18: { Draiocht: 'Draíocht', UCI: 'Odeon Blanchardstown', 'Blanch Library': 'Blanchardstown Library' },
    19: { Topaz: 'Circle K', 'Apple Green': 'Applegreen', 'Bradys': "Brady's" }, 20: { Giraffe: 'Giraffe Childcare', 'Treehouse': 'Tree House Creche' },
    22: { 'Luttrellstown Golf Club': 'Luttrellstown Castle Golf Club', CGC: 'Castleknock Golf Club', Elmgreen: 'Elm Green Golf Club' },
    23: { 'Twelfth Lock': '12th Lock', 'Lock 11': '11th Lock', 'Keenan Bridge': 'Kennan Bridge', Westlink: 'West-Link Bridge', 'Dr. Troy Bridge': 'Dr Troy Bridge' } };
  for (const [q, m] of Object.entries(expect)) {
    const idx = E.buildIndex(accepted, Number(q));
    for (const [typed, canon] of Object.entries(m)) { const r = E.resolve(idx, typed); assert.equal(r.kind === 'match' && r.answer.canonical, canon, `q${q} "${typed}"`); }
  }
  // play it: Day 004 is today when the launch date is 3 days ago
  store.db.meta.launchDate = addDays(dateKey(Date.now()), -3);
  const cfg = (await call('GET', '/api/config')).body.today; assert.equal(cfg.day, 4); assert.equal(cfg.status, 'open');
  const s = (await call('POST', '/api/play/start', { nickname: 'D4' }, 'd4')).body;
  const answers = ['BOI', 'Peter Mark', 'Draiocht', 'Circle K', 'Giraffe', 'Millennium Park Playground', '12th Lock'];
  let last;
  for (const a of answers) {
    await call('POST', '/api/play/begin', { playId: s.play.id }, 'd4');
    last = (await call('POST', '/api/play/answer', { playId: s.play.id, answer: a }, 'd4')).body;
    assert.equal(last.outcome, 'correct', `${a}: ${JSON.stringify(last).slice(0, 200)}`);
    if (!last.play.done) await call('POST', '/api/play/next', { playId: s.play.id }, 'd4');
  }
  assert.equal(last.play.done, true);
});

test('a live store saved before Day 004 (bank v3) picks up the new categories on its next load', () => {
  const { blankState, syncSeeds } = require('../lib/state');
  const live = blankState('2026-12-01');
  live.answers = live.answers.filter(a => a.q < 17);                 // what was deployed before Day 004
  live.meta.seedVersion = 3;
  const r = syncSeeds(live);
  assert.ok(r && r.added >= 128 + 117, JSON.stringify(r));
  for (const q of [17, 18, 19, 20, 21, 22, 23]) assert.ok(live.answers.filter(a => a.q === q).length >= 11, `q${q}`);
  assert.equal(syncSeeds(live), null, 'second load is a no-op');
});

test('Day 007: seven more new categories, every name/alias/abbreviation resolves to exactly one answer', async () => {
  const D = require('../lib/day001'), E = require('../lib/engine');
  const { addDays, dateKey } = require('../lib/util');
  const { store, call } = setup();
  assert.deepEqual(D.DAY7.map(x => x.q), [24, 30, 25, 26, 27, 28, 29]);
  const used = [...D.QUESTIONS.map(x => x.n), ...[D.DAY2, D.DAY3, D.DAY4].flat().map(x => x.q)];
  assert.ok(D.DAY7.every(x => !used.includes(x.q)), 'none asked before');
  const accepted = store.db.answers.filter(a => E.accepted(a));
  for (const { q } of D.DAY7) {
    const list = accepted.filter(a => a.q === q); assert.ok(list.length >= 8, `q${q} has ${list.length}`);
    const idx = E.buildIndex(accepted, q);
    for (const a of list) for (const nm of [a.canonical, ...(a.aliases || []), ...(a.abbreviations || [])]) {
      const r = E.resolve(idx, nm); assert.equal(r.kind === 'match' && r.answer.id, a.id, `q${q} "${nm}" -> ${r.kind} ${r.answer ? r.answer.canonical : ''}`);
    }
  }
  const expect = { 24: { Tescos: 'Tesco', Superquinn: 'SuperValu', 'M&S': 'Marks & Spencer Food Hall' }, 30: { Primark: 'Penneys', 'H and M': 'H&M', Nike: 'Nike Unite' },
    25: { 'Spec Savers': 'Specsavers', 'Plaza Dental': 'The Plaza Dental Practice' }, 26: { Smyths: 'Smyths Toys Superstore', Lego: 'LEGO Store', 'PC World': 'Currys' },
    27: { Woodies: "Woodie's", 'Home Store and More': 'Home Store + More' }, 28: { 'garda station': 'Blanchardstown Garda Station', 'dole office': 'Intreo Centre Blanchardstown', FCC: 'Fingal County Council Civic Offices' },
    29: { NAC: 'National Aquatic Centre', Abbotstown: 'Sport Ireland Campus', FAI: 'FAI Headquarters' } };
  for (const [q, m] of Object.entries(expect)) { const idx = E.buildIndex(accepted, Number(q)); for (const [t, c] of Object.entries(m)) { const r = E.resolve(idx, t); assert.equal(r.kind === 'match' && r.answer.canonical, c, `q${q} "${t}"`); } }
  store.db.meta.launchDate = addDays(dateKey(Date.now()), -6);       // Day 007 is today
  const cfg = (await call('GET', '/api/config')).body.today; assert.equal(cfg.day, 7); assert.equal(cfg.status, 'open');
  const s = (await call('POST', '/api/play/start', { nickname: 'D7' }, 'd7')).body;
  let last;
  for (const a of ['Lidl', 'Penneys', 'Specsavers', 'Smyths', 'Woodies', 'Garda Station', 'National Aquatic Centre']) {
    await call('POST', '/api/play/begin', { playId: s.play.id }, 'd7');
    last = (await call('POST', '/api/play/answer', { playId: s.play.id, answer: a }, 'd7')).body;
    assert.equal(last.outcome, 'correct', `${a}: ${JSON.stringify(last).slice(0, 200)}`);
  }
  assert.equal(last.play.done, true);
});

test('a day nobody wrote still opens: automatic 7-question set from the bank, stable and never repeating yesterday', async () => {
  const D = require('../lib/day001');
  const { addDays, dateKey } = require('../lib/util');
  const a = D.autoDay(8, D.DAY7), b = D.autoDay(8, D.DAY7);
  assert.deepEqual(a, b, 'deterministic'); assert.equal(a.length, 7); assert.equal(new Set(a.map(x => x.q)).size, 7);
  assert.ok(a.every(x => !D.DAY7.some(y => y.q === x.q)), 'no category from the day before');
  const { store, call } = setup();
  store.db.meta.launchDate = addDays(dateKey(Date.now()), -7);       // Day 008: not hand-written
  const t = (await call('GET', '/api/config')).body.today; assert.equal(t.day, 8); assert.equal(t.status, 'open');
  const s = (await call('POST', '/api/play/start', { nickname: 'A8' }, 'a8')).body;
  const st = (await call('POST', '/api/play/begin', { playId: s.play.id }, 'a8')).body;
  assert.ok(st.play.question && st.play.question.text.startsWith('Name a'));
  const fresh = setup(); fresh.store.db.meta.launchDate = addDays(dateKey(Date.now()), -4);   // Day 005 (a gap) is today -> also open
  const t5 = (await fresh.call('GET', '/api/config')).body.today; assert.equal(t5.day, 5); assert.equal(t5.status, 'open');
});
