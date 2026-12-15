'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
require('../src/content.js');
require('../src/chat.js');
require('../src/studio.js');
require('../src/engine.js');
require('../src/save.js');
require('../src/challenge.js');
require('../src/memes.js');
require('../src/arcade.js');
const W = globalThis.WC;
const T = new Date(2026, 1, 1, 10).getTime();
const game = () => new W.Game(W.fresh(T), () => 0.9);
const roundtrip = (s) => W.decode(JSON.stringify(s), s.time);
test('Kod basu przenosi 16 nut z tempem i perkusją. Nie zmienia muzyki odbiorcy', () => {
  const rng = W.seeded(676767);
  for (let i = 0; i < 1600; i++) {
    const notes = Array.from({ length: 16 }, () => Math.floor(rng() * 53));
    notes[0] = i % 53;
    notes[1] = 52;
    const riff = { notes, bpm: 60 + (i % 121), drums: !!(i % 2), use: true, saved: true };
    const code = W.encodeRiff(riff);
    assert.ok(code.length <= 31);
    const link = W.riffURL('https://grupa.example/zst/?x=2#stary', code);
    assert.equal(link, 'https://grupa.example/zst/#riff=' + code);
    for (const raw of [code, '  ' + code + '\n', '#riff=' + code, link]) {
      assert.deepEqual(W.parseRiff(raw), { ...riff, saved: false, use: false });
    }
    assert.equal(W.parseChallenge(code), null);
    assert.equal(W.riffURL('file:///home/gra.html', code), '');
    assert.equal(W.parseRiff(code.slice(0, -1) + (code.endsWith('9') ? '8' : '9')), null);
  }
});
test('Riff odrzuca zły format, wyciszone takty, uszkodzony adres i literówki', () => {
  const r = W.riffDefault();
  for (const candidate of [
    null,
    8,
    [],
    { ...r, bpm: 181 },
    { ...r, notes: Array(16) },
    { ...r, notes: Array(16).fill(0) },
    { ...r, notes: Array(16).fill(53) },
  ]) {
    assert.equal(W.encodeRiff(candidate), null);
  }
  const code = W.encodeRiff(r);
  assert.equal(code, 'B1-112P-1014-0160-E0HE-6040-29');
  for (const text of [
    null,
    8,
    [],
    code.toLowerCase(),
    code.replace('P', 'B'),
    code.replace('E0HE', 'E0Hq'),
    'https://[a#riff=' + code,
    'x'.repeat(2049),
    code + '!',
    '#wyzwanie=' + code,
    'https://test.pl/#riff=' + code + '#riff=' + code,
  ]) {
    assert.equal(W.parseRiff(text), null);
  }
});
function memory() {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
}

test('Pierwsze 20 kliknięć i stałe progi combo', () => {
  const g = game();
  for (let i = 1; i <= 20; i++) assert.equal(g.click(T + i * 200).amount, 1);
  assert.equal(g.s.cash, 20);
  assert.equal(g.active(T + 4000), true);
  assert.equal(g.active(T + 12000), false);
  assert.equal(g.click(T + 4200).amount, 2);
  assert.equal(g.s.combos, 1);
  assert.equal(g.claim(T + 4200), 25);
  assert.equal(g.claim(T + 4200), 0);
  assert.equal(g.click(T + 13000).amount, 1);
  assert.equal(g.streak, 1);
  g.click(T + 14200);
  assert.equal(g.streak, 2);
  g.click(T + 15401);
  assert.equal(g.streak, 1);
});
test('Krytyk ×3 łączy się z mnożnikiem smoka', () => {
  const g = game();
  g.rng = () => 0;
  g.s.cash = 1500;
  g.buy(T, 5);
  for (let i = 0; i < 20; i++) assert.equal(g.click(T + i).crit, false);
  const a = g.click(T + 21);
  assert.ok(a.crit);
  assert.equal(a.amount, 9);
});
test('Zakupy pakietowe kosztują tyle samo co pojedyncze', () => {
  for (const id of W.items.map((x) => x.id)) {
    const a = game(),
      b = game();
    a.s.cash = b.s.cash = 2e6;
    const q = a.buy(T, id, 250);
    assert.ok(q.can && a.s.cash >= 0);
    for (let i = 0; i < q.n; i++) assert.ok(b.buy(T, id).can);
    assert.equal(a.s.cash, b.s.cash);
    assert.equal(a.s.l[id], b.s.l[id]);
    if (id === 0) assert.equal(q.n, 1);
    else assert.ok(!W.quote(a.s, id).can);
  }
  const poor = game();
  assert.equal(poor.buy(T, 1, 10).can, false);
  assert.equal(poor.s.cash, 0);
});
test('Każda z 16 form wymaga osobnego zakupu i zwiększa moc', () => {
  const g = game();
  g.s.cash = 30;
  g.buy(T, 1);
  for (const f of W.forms.slice(1)) {
    const { tap, rate } = g.e;
    g.s.cash = f.cost;
    g.s.skin = 0;
    assert.equal(g.buy(T, 0, 10).n, 1);
    assert.ok(g.e.tap > tap && g.e.rate > rate);
    assert.equal(g.s.best, f.id);
    assert.equal(g.s.skin, -1);
    assert.equal(g.s.cash, 0);
  }
  assert.ok(g.buy(T, 0).full);
  assert.deepEqual(roundtrip(g.s), g.s);
});
test('Automat nalicza ułamki, nie nalicza drugi raz i respektuje limit offline', () => {
  const g = game();
  g.s.cash = 30;
  g.buy(T, 1);
  assert.equal(g.step(T + 250), 0);
  assert.equal(g.s.fraction, 0.5);
  assert.equal(g.step(T + 500), 1);
  assert.equal(g.step(T), 0);
  assert.equal(g.step(T + 500), 0);
  assert.equal(g.step(T + 500 + 1000 * 60 * 60 * 8), 14400);
  assert.equal(g.step(g.s.time), 0);
  assert.deepEqual(roundtrip(g.s), g.s);
});
test('Ulepszenie nie działa wstecz', () => {
  const g = game();
  g.s.cash = 10000;
  g.buy(T, 1);
  g.buy(T + 5000, 0);
  assert.equal(g.s.earned, 10);
  assert.equal(g.step(T + 6000), g.e.rate);
});
test('Dzwonek ma okno 7 s i płaci tylko raz', () => {
  const g = game();
  g.click(T);
  g.bell(T + 30000);
  assert.equal(g.ring(T + 35000), 15);
  assert.equal(g.ring(T + 35000), 0);
  g.bell(T + 90000);
  assert.equal(g.ring(T + 97000), 0);
});
test('Pet wyprawowy zachowuje bonus, jedna wyprawa naraz i 12 różnych naklejek', () => {
  const g = game();
  g.s.cash = 9000;
  assert.ok(!g.send(T, 0));
  g.buy(T, 3);
  g.buy(T, 4);
  assert.equal(g.s.pet, 3);
  assert.ok(!g.choosePet(T, 5));
  const idle = g.e.rate;
  assert.ok(g.choosePet(T, 4));
  assert.ok(g.e.rate < idle);
  for (let i = 0; i < 4; i++) {
    const t = g.s.time;
    assert.ok(g.send(t, 2));
    assert.ok(!g.send(t, 1));
    const { end, amount } = g.s.trip;
    assert.deepEqual(roundtrip(g.s), g.s);
    assert.equal(g.collect(end - 1), null);
    const loot = g.collect(end);
    assert.equal(loot.amount, amount);
    assert.equal(loot.loot.length, i < 3 ? 4 : 0);
    assert.equal(g.collect(end), null);
  }
  assert.equal(new Set(g.s.stickers).size, 12);
  assert.deepEqual(roundtrip(g.s), g.s);
});
test('Zadania dnia liczą przyrost i trzecia nagroda jest podwójna', () => {
  const g = game();
  g.click(T);
  g.step(T + 86400000);
  const list = W.dailyList(g.s);
  for (let i = 0; i < list.length; i++) {
    const q = list[i];
    assert.equal(q.current, 0);
    assert.equal(g.claimDaily(g.s.time, i), 0);
    g.s[q.key] += q.target;
    const value = g.dailyPrize();
    assert.equal(g.claimDaily(g.s.time, i), i === 2 ? 2 * value : value);
    assert.equal(g.claimDaily(g.s.time, i), 0);
  }
  assert.equal(g.s.days, 1);
  g.step(g.s.time + 86400000);
  assert.ok(W.dailyList(g.s).every((x) => !x.claimed && x.current === 0));
  assert.deepEqual(roundtrip(g.s), g.s);
});
test('Minigry przyznają unikalne pocztówki i zapisują rekordy', () => {
  const g = game();
  W.games.forEach((v, i) => {
    assert.equal(g.play(T, i, v.max + 1), null);
    assert.equal(g.play(T, i, -1), null);
    assert.equal(g.play(T, i, v.goal - 1).card, false);
    assert.equal(g.play(T, i, v.goal).card, true);
    assert.equal(g.play(T, i, v.max).card, false);
    g.play(T, i, v.max - 1);
    assert.equal(g.s.records[i], v.max);
  });
  assert.equal(W.metrics(g.s).cards, W.games.length);
  assert.equal(W.metrics(g.s).perfect, W.games.length);
  assert.deepEqual(roundtrip(g.s), g.s);
});
test('Pola szyfru zawsze mają rozwiązanie, spadające przedmioty dają maksymalny wynik', () => {
  let seed = 123456;
  for (let i = 0; i < 1000; i++) {
    const rng = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    let { board, moves } = W.puzzle(rng);
    assert.notEqual(board, 65535);
    for (let j = 0; j < 16; j++) if (moves & (1 << j)) board ^= W.masks[j];
    assert.equal(board, 65535);
    const drops = W.drops(rng);
    assert.equal(drops.length, 24);
    assert.ok(drops.every((d) => d.lane >= 0 && d.lane < 3));
    assert.equal(
      drops.reduce((sum, d) => sum + Math.max(0, d.points), 0),
      W.games[2].max
    );
  }
  assert.equal(W.aimPoints(50, 50), 100);
  assert.equal(W.aimPoints(64, 50), 60);
  assert.equal(W.aimPoints(65, 50), 0);
});
test('Nowy semestr zachowuje kolekcję, nie powiela gwiazdek, resetuje portfel', () => {
  const g = game();
  g.s.cash = 1e14;
  for (let i = 1; i <= 7; i++) g.buy(T, 0);
  assert.equal(g.reset(T), 0);
  for (let i = 8; i <= 16; i++) g.buy(T, 0);
  g.buy(T, 5);
  g.send(T, 1);
  g.play(T, 2, 400);
  const prev = g.s.trip;
  assert.equal(g.reset(T), 55);
  assert.equal(g.s.l[0], 0);
  assert.equal(g.s.best, 16);
  assert.equal(g.s.pet, -1);
  assert.equal(g.s.cash, 0);
  assert.equal(g.s.records[2], 400);
  assert.equal(g.s.trip, prev);
  assert.equal(g.reset(T), 0);
  assert.ok(g.talent(T, 0));
  assert.ok(g.talent(T, 0));
  assert.equal(W.starsLeft(g.s), 52);
  assert.ok(g.talent(T, 5));
  assert.equal(g.s.cash, 250);
  assert.deepEqual(roundtrip(g.s), g.s);
});
test('Zapis v1 zachowuje stary kciuk, portfel, zakupione poziomy i liczniki', () => {
  const v1 = { cash: 129.7, l: [6, 5, 4, 3, 2, 1, 1, 1, 1], clicks: 200, mission: 4, time: T, sound: false };
  const s = W.decode(JSON.stringify(v1), T);
  assert.equal(s.veteran, 6);
  assert.equal(s.cash, 129);
  assert.equal(s.clicks, 200);
  assert.equal(s.legacyMissions, 3);
  assert.equal(s.settings.sound, false);
  assert.deepEqual(s.l, [0, ...v1.l.slice(1), 0, 0]);
  assert.equal(s.pet, 5);
  assert.equal(W.metrics(s).pets, 3);
  assert.deepEqual(roundtrip(s), s);
});
test('Walidacja odrzuca zły format i wartości spoza zakresu', () => {
  for (const raw of ['x', 'null', '"foo"', '{}', '[]', '{"version":3}', ' '.repeat(65537)])
    assert.throws(() => W.decode(raw));
  for (const changes of [
    { cash: -5 },
    { version: 9 },
    { cash: 1.9 },
    { l: [] },
    { time: null },
    { stickers: [1, 1] },
    { settings: {} },
    { pet: 4 },
    { stars: 0, talents: [1, 0, 0, 0, 0, 0] },
    { best: 99 },
    { trip: { id: 5 } },
    { records: [9999, 1, 1, 1] },
  ]) {
    assert.throws(() => W.decode(JSON.stringify({ ...W.fresh(T), ...changes })));
  }
});
test('Odzyskiwanie, kopia sprzed importu, konflikt dwóch kart i brak pamięci', () => {
  const db = memory(),
    a = new W.Store(db),
    b = new W.Store(db);
  const s = a.load(T);
  s.cash = 5;
  a.save(s);
  b.load(T);
  s.cash = 6;
  a.save(s, true);
  assert.equal(W.decode(a.prior(), T).cash, 5);
  assert.ok(b.changed());
  assert.ok(!b.save(s));
  db.setItem(W.KEY, 'x');
  const c = new W.Store(db);
  assert.equal(c.load(T).cash, 5);
  const blocked = new W.Store({
    getItem() {
      throw Error();
    },
  });
  assert.equal(blocked.load(T).cash, 0);
  assert.ok(!blocked.save(s));
});
test('Zamknięte rozmowy i sekrety nie są dostępne przed spełnieniem warunków', () => {
  const g = game();
  assert.ok(!g.reply(T, 1, 1));
  assert.ok(!g.reply(T, 0, 9));
  assert.ok(g.reply(T, 0, 2));
  assert.ok(!g.reply(T, 0, 1));
  assert.equal(g.s.replies[0], 2);
  assert.throws(() => W.decode(JSON.stringify({ ...g.s, skin: 17 })));
  assert.equal(W.wearable(g.s, 17), false);
  assert.equal(W.wearable(g.s, 20), false);
  assert.deepEqual(roundtrip(g.s), g.s);
  g.s.cash = 1e15;
  for (let i = 1; i <= 16; i++) {
    g.buy(T, 0);
    assert.ok(g.reply(T, i, (i % 2) + 1));
  }
  assert.ok(W.wearable(g.s, 17));
  W.games.forEach((v, i) => g.play(T, i, v.max));
  assert.ok(W.wearable(g.s, 18));
  g.s.stickers = W.stickers.map((_, i) => i);
  assert.ok(W.wearable(g.s, 19));
  g.reset(T);
  assert.ok(W.wearable(g.s, 20));
  g.s.skin = 20;
  assert.equal(W.metrics(g.s).skins, 4);
  assert.deepEqual(roundtrip(g.s), g.s);
  assert.equal(W.avatar(1, 10), 9);
  assert.equal(W.avatar(2, 25), 22);
  assert.equal(W.avatar(2, 50), 23);
});
require('../src/duel.js');
test('Pojedynek dwóch osób rozlicza falstart, sygnał i najkrótszy czas', () => {
  const m = new W.Match(false, () => 0);
  m.swap(0);
  assert.notEqual(m.fighters[0], m.fighters[1]);
  m.press(0, T);
  m.press(1, T + 5);
  assert.equal(m.phase, 'wait');
  m.press(1, T + 100);
  assert.equal(m.winner, 0);
  assert.equal(m.falseStart, true);
  for (let i = 0; i < 2; i++) {
    m.clear();
    m.press(1, T);
    m.press(0, T);
    m.advance(T + 1101);
    assert.equal(m.phase, 'go');
    m.press(0, T + 1401 - i);
    m.press(1, T + 1501);
  }
  assert.equal(m.record, 299);
  assert.deepEqual(m.scores, [3, 0]);
  assert.equal(m.phase, 'end');
  const g = game();
  assert.equal(g.duel(T, m), 0);
  assert.equal(g.s.duels, 1);
  assert.equal(g.s.reaction, 299);
});
test('Pojedynek z komputerem kończy się wypłatą tylko raz', () => {
  const m = new W.Match(true, () => 0);
  m.press(0, T);
  m.advance(T + 1200);
  m.press(0, T + 1900);
  assert.equal(m.winner, 1);
  for (let i = 0; i < 3; i++) {
    m.clear();
    m.press(0, T);
    m.advance(T + 1200);
    m.press(0, T + 1400);
  }
  const g = game();
  assert.equal(g.duel(T, m), 25);
  assert.equal(g.duel(T, m), 0);
  assert.equal(g.s.duels, 1);
  assert.equal(g.s.soloWins, 1);
  assert.deepEqual(roundtrip(g.s), g.s);
});
test('Aura ładuje się po 67 naciśnięciach, zużywa raz i wzmacnia tylko wybraną moc', () => {
  const g = game();
  for (let i = 0; i < 66; i++) g.click(T);
  assert.equal(g.cast(T, 0), null);
  g.click(T);
  assert.equal(g.s.aura.charge, 67);
  assert.equal(g.cast(T, 2), null);
  assert.equal(g.cast(T, 1), null);
  assert.equal(g.s.aura.charge, 67);
  assert.ok(g.cast(T, 0));
  assert.equal(g.tapPower(T), g.e.tap * 6);
  assert.equal(g.tapPower(T + 10000), g.e.tap);
  assert.equal(g.cast(T, 0), null);
  assert.deepEqual(roundtrip(g.s), g.s);
  g.s.cash = 1000;
  g.buy(T, 1);
  g.buy(T, 2);
  g.s.aura.charge = 67;
  assert.ok(!g.canCast(T, 1));
  assert.equal(g.cast(T + 11000, 1).amount, g.e.rate * 45);
  g.s.aura.charge = 67;
  assert.ok(g.cast(T + 11000, 2));
  assert.deepEqual(roundtrip(g.s), g.s);
  for (let i = 0; i < 21; i++) assert.equal(g.click(T + 12000).crit, true);
  assert.equal(g.click(T + 12000).crit, false);
  assert.equal(W.metrics(g.s).casts, 3);
  assert.equal(W.metrics(g.s).casters, 3);
});
test('Naliczenie pensji w małych krokach nie traci ułamka', () => {
  const g = game();
  g.s.cash = 30;
  g.buy(T, 1);
  for (let i = 1; i <= 10; i++) g.step(T + i * 50);
  assert.equal(g.s.cash, 1);
  assert.equal(g.s.fraction, 0);
});
test('Losowe sesje z odświeżaniem gry zachowują poprawny stan', () => {
  let seed = 5;
  const rand = () => {
    seed = (seed * 48271) % 2147483647;
    return seed / 2147483647;
  };
  for (let player = 0; player < 6; player++) {
    let g = new W.Game(W.fresh(T), rand),
      t = T;
    for (let i = 0; i < 2200; i++) {
      t += Math.floor(rand() * 600);
      const n = Math.floor(rand() * 24);
      if (n < 11) g.click(t);
      else if (n === 11) g.cast(t, Math.floor(rand() * W.crew.length));
      else if (n === 12) g.claim(t);
      else if (n === 13) g.play(t, 0, Math.floor(rand() * 6) * 100);
      else if (n === 14) g.claimDaily(t, i % 3);
      else if (n === 15) g.s.trip ? g.collect(t) : g.send(t, 0);
      else if (n === 16) g.buy(t, 0);
      else if (n === 18) g.visit(t, i % 2);
      else if (n === 17) g.mood(t, 1 - g.s.ks.mode);
      else g.buy(t, Math.floor(rand() * W.items.length), [1, 10, 250][i % 3]);
      if (i % 71 === 0) {
        assert.deepEqual(roundtrip(g.s), g.s);
        g = new W.Game(roundtrip(g.s), rand);
      }
      assert.ok(g.s.cash >= 0 && Number.isFinite(g.s.cash) && g.s.earned >= g.s.cash);
      assert.ok(g.s.l.every((v, j) => v <= W.limits[j]));
    }
  }
});

test('Wyzwania dają ten sam zestaw kart, celów, szyfrów i przeszkód', () => {
  const boards = [
    (r) => W.shuffle([21, 37, 48, 64, 78], r),
    (r) => W.shuffle([0, 1, 2, 3, 10, 9, 0, 1, 2, 3, 10, 9], r),
    W.drops,
    W.puzzle,
    W.trainPattern,
    W.codeQuiz,
    W.nightMaps,
  ];
  for (let id = 0; id < W.games.length; id++) {
    for (const n of [0, 1, 67, 0xaccdb123, 0xffffffff]) {
      const score = W.games[id].max;
      const code = W.encodeChallenge(id, n, score);
      const url = W.challengeURL('https://example.org/wojdat/?prywatny=1#test', code);
      assert.equal(url, 'https://example.org/wojdat/#wyzwanie=' + code);
      const guest = W.parseChallenge(url);
      assert.deepEqual(guest, { id, seed: n, score, code });
      assert.deepEqual(W.parseChallenge(' ' + code.toLowerCase() + ' '), guest);
      assert.deepEqual(boards[id](W.seeded(n)), boards[guest.id](W.seeded(guest.seed)));
      assert.equal(W.parseChallenge(code + 'x'), null);
      assert.equal(W.parseChallenge(code.replace(/\d\d$/, '99')), null);
      assert.equal(W.encodeChallenge(id, n, score + 1), null);
    }
  }
  assert.equal(W.challengeURL('file:///pobrane/gra.html', 'abc'), '');
  assert.equal(W.parseChallenge('W1-0-AABBCCDD-2-3'), null);
  assert.equal(W.parseChallenge(null), null);
  assert.equal(W.parseChallenge('0'.repeat(2049)), null);
});

test('Każda forma ma swój podpis do mema i zestaw dodatkowych propozycji', () => {
  const texts = new Set();
  for (const f of [...W.forms, ...W.secrets]) {
    const lines = W.captions(f.id);
    assert.ok(lines.length > 10);
    texts.add(lines[0].join(' '));
    assert.ok(lines.every((row) => row.length === 2 && row.every((line) => line.length <= 60)));
  }
  assert.equal(texts.size, W.forms.length + W.secrets.length);
});

test('Wcześniejszy stan v2 uzupełnia się bez utraty kolekcji i premii', () => {
  const s = W.fresh(T);
  s.l = [4, 5, 6, 7, 8, 9, 10, 11, 3];
  s.best = 4;
  s.aura.uses = [12, 13, 16];
  s.wins = [2, 2, 2, 2];
  s.records = W.games.slice(0, 4).map((g) => g.max);
  s.skin = 18;
  delete s.term;
  delete s.theme;
  delete s.ks;
  const v = roundtrip(s);
  assert.deepEqual(v.l, [...s.l, 0, 0]);
  assert.deepEqual(v.records, [...s.records, 0, 0, 0]);
  assert.deepEqual(v.aura.uses, [...s.aura.uses, 0, 0]);
  assert.equal(v.skin, 18);
  assert.ok(W.wearable(v, 18));
  assert.equal(v.term.won, 0);
  assert.equal(v.ks.copied, 0);
  assert.deepEqual(roundtrip(v), v);
});
test('Śpioszek zachowuje ułamki, ładuje offline, Gniewek podwaja dokładnie do wyczerpania kopii', () => {
  const g = game(),
    k = g.s.ks;
  assert.equal(g.mood(T, 1), false);
  g.s.cash = 160;
  assert.ok(g.buy(T, 9).can);
  assert.equal(g.e.rate, 6);
  assert.equal(g.e.tap, 1);
  g.step(T + 1999);
  assert.equal(k.copies, 0);
  assert.equal(k.partial, 1999);
  g.step(T + 2000);
  assert.equal(k.copies, 1);
  assert.equal(g.s.cash, 12);
  g.step(T + 30000);
  assert.equal(k.copies, 15);
  g.step(T + 90000);
  assert.equal(k.copies, 30);
  assert.ok(g.mood(T + 90000, 1));
  assert.equal(g.e.rate, 0);
  assert.equal(g.e.tap, 13);
  assert.equal(g.mood(T + 90000, 1), false);
  for (let i = 0; i < 30; i++) {
    const t = T + 100000 + i * 2000;
    assert.equal(g.tapPower(t), 2 * g.e.tap);
    const earlier = g.e.tap;
    const c = g.click(t);
    assert.ok(c.copied);
    assert.equal(c.amount, earlier * 2);
  }
  assert.equal(g.click(T + 160000).copied, false);
  assert.equal(k.copies, 0);
  assert.equal(k.copied, 30);
  assert.ok(g.mood(T + 161000, 0));
  const resumed = new W.Game(roundtrip(g.s));
  resumed.step(T + 30000000);
  assert.equal(resumed.s.ks.copies, 30);
  assert.equal(resumed.s.ks.copied, 30);
  assert.equal(resumed.s.ks.partial, 0);
  assert.equal(g.e.rate, 6);
});
test('Turbo Ksero, combo i krytyk nie powielają klików ani ładunku aury', () => {
  const g = game();
  g.s.cash = 1e12;
  for (let i = 0; i < 67; i++) g.click(T);
  assert.equal(g.cast(T, 3), null);
  g.buy(T, 9);
  assert.ok(g.cast(T, 3));
  assert.equal(g.s.ks.copies, 67);
  assert.equal(g.s.ks.mode, 1);
  assert.equal(g.s.aura.uses[3], 1);
  g.mood(T, 0);
  g.step(T + 60000);
  assert.equal(g.s.ks.copies, 67);
  g.mood(T + 60000, 1);
  g.s.aura.charge = 67;
  assert.equal(g.cast(T + 60000, 3), null);
  g.buy(T + 60000, 2);
  assert.ok(g.cast(T + 60000, 2));
  for (let i = 1; i <= 21; i++) {
    const amount = g.e.tap * 2 * 3 * (i === 21 ? g.e.combo : 1);
    const c = g.click(T + 60000 + i * 10);
    assert.equal(c.amount, amount);
    assert.equal(c.copied, true);
  }
  assert.equal(g.s.aura.charge, 21);
  assert.equal(g.s.ks.copies, 46);
  assert.equal(g.s.clicks, 88);
  assert.deepEqual(roundtrip(g.s), g.s);
  for (let i = 0; i < 8; i++) g.buy(T + 70000, 0);
  assert.equal(g.reset(T + 70000), 1);
  assert.equal(g.s.ks.copies, 0);
  assert.equal(g.s.ks.mode, 0);
  assert.equal(g.s.ks.copied, 21);
  assert.equal(g.s.ks.best, 1);
});
test('Próby ekipy liczą dokładnie 6:07 i 67 klików, wymagają drugiego semestru i zapamiętują motywy', () => {
  const g = game();
  const advance = (t) => {
    for (let i = 0; i < 8; i++) g.buy(t, 0);
  };
  g.s.cash = 1e10;
  advance(T);
  assert.equal(g.s.term.won, 0);
  assert.equal(g.theme(1), false);
  assert.ok(g.reset(T));
  g.s.cash = 1e10;
  const t = T + 1000000;
  g.buy(t, 9);
  for (let i = 1; i <= 67; i++) g.click(t + i);
  advance(t + 367000);
  assert.deepEqual(g.s.term.last, [367000, 67, true]);
  assert.equal(g.s.term.won, 7);
  for (let i = 0; i <= 3; i++) assert.equal(g.theme(i), true);
  assert.equal(g.theme(4), false);
  assert.deepEqual(roundtrip(g.s), g.s);
  g.buy(t + 368000, 3);
  assert.equal(g.s.term.last[2], true);
  assert.ok(g.reset(t + 369000));
  assert.equal(g.s.theme, 3);
  assert.equal(g.s.term.won, 7);
  assert.equal(g.s.term.start, 0);
});
test('Ominięta próba pozostaje zablokowana do kolejnego semestru', () => {
  const g = game();
  g.s.resets = 1;
  g.s.cash = 1e12;
  g.buy(T, 3);
  for (let i = 0; i < 68; i++) g.click(T);
  for (let i = 0; i < 8; i++) g.buy(T + 367001, 0);
  assert.equal(g.s.term.won, 0);
  assert.deepEqual(g.s.term.last, [367001, 68, false]);
  assert.equal(g.theme(2), false);
  assert.equal(g.s.term.fewest, 68);
});
test('Ekspres ma obydwa nastroje w każdej rundzie oraz powtarzalną trasę', () => {
  for (let i = 0; i < 2000; i++) {
    const p = W.trainPattern(W.seeded(i));
    assert.deepEqual(p, W.trainPattern(W.seeded(i)));
    assert.deepEqual(
      p.map((x) => x.length),
      [3, 4, 5, 6, 7]
    );
    assert.ok(p.every((x) => x.includes(0) && x.includes(1)));
  }
  assert.deepEqual(W.crew, [0, 1, 2, 9, 10]);
  assert.ok(W.memeSubject(101).path.endsWith('20.webp'));
  assert.ok(W.memeSubject(102).path.endsWith('21.webp'));
  assert.equal(W.ksChat.length, W.chats.length);
  assert.ok(W.ksChat.every((x) => x.length === 2));
  const match = new W.Match();
  match.swap(1);
  assert.equal(match.fighters[1], 9);
  match.swap(1);
  assert.equal(match.fighters[1], 10);
  match.swap(1);
  assert.equal(match.fighters[1], 1);
});
test('Nowe pola zapisu wymagają poprawnych zakresów i zdobytych motywów', () => {
  const bad = [
    (s) => (s.ks.mode = 2),
    (s) => (s.ks.copies = 68),
    (s) => (s.ks.mode = 1),
    (s) => (s.ks.partial = 2000),
    (s) => (s.term.won = 9),
    (s) => (s.theme = 2),
    (s) => (s.term.base = 2),
    (s) => (s.records[4] = 1001),
    (s) => (s.aura.uses[3] = -1),
  ];
  for (const f of bad) {
    const s = W.fresh(T);
    f(s);
    assert.throws(() => roundtrip(s));
  }
});

test('Wojtyła wpada po 113 klikach, oferta czeka na odbiór i nie da się odebrać jej dwa razy', () => {
  let g = game();
  for (let n = 0; n < 112; n++) assert.equal(g.click(T).arrived, false);
  assert.equal(g.s.guest.left, 1);
  assert.equal(g.visit(T, 0), null);
  assert.ok(g.click(T).arrived);
  g.step(T + 10000000);
  g = new W.Game(roundtrip(g.s), () => 0.5);
  assert.equal(g.s.guest.left, 0);
  assert.equal(g.visit(g.s.time, 2), null);
  const a = g.s.cash,
    amount = g.visitPrize();
  assert.equal(g.visit(g.s.time, 0).amount, amount);
  assert.equal(g.s.cash, a + amount);
  assert.equal(g.s.guest.left, 367);
  assert.equal(g.s.guest.visits, 1);
  assert.equal(g.visit(g.s.time, 0), null);
  assert.equal(W.metrics(g.s).visits, 1);
  assert.deepEqual(roundtrip(g.s), g.s);
});

test('Prezenty, Gniewek, krytyk, kombo i dodatkowe 33 kliki mnożą się tylko przy trafieniu', () => {
  const g = game(),
    s = g.s;
  s.guest.left = 0;
  s.cash = 1e7;
  g.buy(T, 2);
  g.buy(T, 9);
  g.buy(T, 10, 5);
  s.aura.charge = 67;
  assert.ok(g.cast(T, 3));
  assert.equal(g.visit(T, 1).hits, 33);
  s.aura.charge = 67;
  assert.ok(g.cast(T, 2));
  assert.equal(g.tapPower(T, false), g.e.tap);
  for (let i = 1; i <= 34; i++) {
    const expected = g.e.tap * (i > 20 ? 3 : 1) * (i <= 21 ? 3 : 1) * (i <= 33 ? 2 : 1) * 2;
    const r = g.click(T);
    assert.equal(r.amount, expected);
    assert.equal(r.guestBoost, i <= 33);
    assert.equal(s.clicks, i);
    assert.equal(s.ks.copies, 67 - i);
  }
  assert.equal(s.guest.boost, 0);
  assert.deepEqual(roundtrip(s), s);
});

test('Szynek daje 0,2 do combo, może je uruchomić i przedłużyć. Maksymalny mnożnik ze smokiem wynosi 8', () => {
  const g = game(),
    s = g.s;
  s.aura.charge = 67;
  s.cash = 1e21;
  assert.ok(!g.cast(T, 4));
  g.buy(T, 10);
  assert.equal(g.e.combo, 2.2);
  assert.ok(g.cast(T, 4));
  assert.equal(g.comboEnd, T + 20000);
  assert.equal(s.combos, 1);
  assert.equal(g.tapPower(T), Math.round(g.e.tap * 2.2));
  for (let i = 0; i < 67; i++) g.click(T + i * 10);
  g.cast(T + 670, 4);
  assert.equal(g.comboEnd, T + 40000);
  assert.equal(s.combos, 1);
  assert.equal(s.aura.uses[4], 2);
  assert.ok(!g.active(T + 40000));
  assert.equal(g.buy(T + 40000, 10, 250).n, 24);
  g.buy(T + 40000, 5);
  assert.equal(g.e.combo, 8);
  assert.deepEqual(roundtrip(s), s);
});

test('Kod Antka ma trzy różne warianty i zgodne z JS wyniki każdego zadania', () => {
  const vm = require('node:vm');
  const bank = new Map();
  for (let i = 0; i < 2000; i++) {
    const q = W.codeQuiz(W.seeded(i));
    assert.equal(q.length, 6);
    q.forEach((step) => {
      assert.equal(new Set(step.choices).size, 3);
      assert.ok(step.correct >= 0 && step.correct < 3 && step.explanation);
      assert.ok(step.choices.every((x) => typeof x === 'string'));
      if (bank.has(step.source)) assert.equal(bank.get(step.source), step.choices[step.correct]);
      else bank.set(step.source, step.choices[step.correct]);
    });
  }
  // Tylko autorskie przykłady z powyższej funkcji. Gra sama nigdy nie uruchamia kodu pytań.
  const sandbox = vm.createContext({
    console: {
      log: (v) => {
        sandbox.output = String(v);
      },
    },
  });
  for (const [text, expected] of bank) {
    sandbox.output = null;
    vm.runInContext('{' + text + '}', sandbox);
    assert.equal(sandbox.output, expected, text);
  }
  assert.ok(bank.size > 1000);
});

test('Zapis sprzed dodania Szynka zachowuje poziomy i moc antkowego slotu, dolicza pola gościa', () => {
  const s = W.fresh(T);
  s.l = [5, 3, 7, 0, 0, 0, 0, 0, 0, 4];
  s.best = 5;
  s.ks.best = 4;
  s.clicks = 145;
  s.aura.uses = [0, 0, 11, 0];
  s.records = [0, 0, 0, 0, 900];
  s.wins = [0, 0, 0, 0, 2];
  delete s.guest;
  const v = roundtrip(s);
  assert.equal(v.l[2], 7);
  assert.equal(v.l[9], 4);
  assert.equal(v.l[10], 0);
  assert.equal(v.aura.uses[2], 11);
  assert.equal(v.guest.left, 0);
  assert.equal(v.records[4], 900);
  assert.equal(v.records[5], 0);
  assert.deepEqual(roundtrip(v), v);
  for (const bad of [{ left: -1 }, { boost: 34 }, { boost: 1 }, { visits: -1 }, { left: 468 }]) {
    assert.throws(() => roundtrip({ ...v, guest: { ...v.guest, ...bad } }));
  }
});

test('Nocny spacer generuje rozwiązywalne mapy i podpowiada drogę także po pomyłce', () => {
  let shortest = Infinity,
    longest = 0;
  for (let i = 0; i < 2000; i++) {
    const maps = W.nightMaps(W.seeded(i));
    assert.equal(maps.length, 3);
    maps.forEach((m, index) => {
      let at = m.start,
        got = 0;
      const path = W.nightPath(m);
      assert.equal(path.length, m.min);
      assert.equal(m.stars.length, index + 1);
      assert.equal(
        new Set([m.start, m.exit, ...m.walls, ...m.stars]).size,
        m.stars.length + m.walls.length + 2
      );
      assert.ok(m.min >= 8 && m.min <= 20);
      shortest = Math.min(shortest, m.min);
      longest = Math.max(longest, m.min);
      for (const to of path) {
        const distance = Math.abs((at % 5) - (to % 5)) + Math.abs(Math.floor(at / 5) - Math.floor(to / 5));
        assert.equal(distance, 1);
        assert.ok(!m.walls.includes(to));
        if (to === m.exit) assert.equal(got, m.all);
        got = W.nightMove(m, at, got, to);
        assert.ok(got >= 0);
        at = to;
      }
      assert.equal(at, m.exit);
      assert.equal(got, m.all);
      assert.equal(W.routeScore(m.min, path.length, 0), 300);
      assert.equal(W.routeScore(m.min, path.length + 2, 1), 200);
      assert.equal(W.routeScore(m.min, path.length + 20, 0), 0);
      if (i < 30) {
        // Wróć do startu po pierwszym kroku, każda dalsza podpowiedź nadal daje rozwiązanie.
        let from = m.start,
          mask = W.nightMove(m, m.start, 0, path[0]);
        for (let k = 0; k < 26 && from !== m.exit; k++) {
          const list = W.nightPath(m, from, mask);
          mask = W.nightMove(m, from, mask, list[0]);
          from = list[0];
        }
        assert.equal(from, m.exit);
      }
    });
  }
  assert.ok(shortest < longest);
  const map = W.nightMaps(() => 0)[0];
  assert.equal(W.nightMove(map, 4, 0, 5), -1);
  assert.equal(W.nightMove(map, 19, 0, 24), -1);
});

test('Studio stroi struny do E1, A1, D2 i G2, a 12. próg podnosi dźwięk o oktawę', () => {
  const b = W.bass;
  [41.203, 55, 73.416, 97.999].forEach((hz, i) => {
    const root = b.pack(i, 0);
    assert.ok(Math.abs(b.frequency(root) - hz) < 0.001);
    for (let k = 0; k <= 12; k++) {
      assert.equal(b.stringOf(b.pack(i, k)), i);
      assert.equal(b.fretOf(b.pack(i, k)), k);
    }
    assert.ok(Math.abs(b.frequency(root + 12) - b.frequency(root) * 2) < 1e-10);
  });
});

test('WAV ma poprawną długość, próbki, format i bezgłośne końce pętli', () => {
  for (const bpm of [60, 112, 141, 180]) {
    const r = { ...W.riffDefault(), bpm };
    const bytes = Buffer.from(W.bass.wav(r)),
      n = Math.round((44100 * 480) / bpm);
    assert.equal(bytes.length, n * 2 + 44);
    assert.equal(bytes.toString('ascii', 0, 4), 'RIFF');
    assert.equal(bytes.toString('ascii', 8, 12), 'WAVE');
    assert.equal(bytes.readUInt32LE(4), bytes.length - 8);
    assert.equal(bytes.readUInt32LE(40), n * 2);
    assert.equal(bytes.readUInt16LE(22), 1);
    assert.equal(bytes.readUInt32LE(24), 44100);
    assert.equal(bytes.readUInt16LE(34), 16);
    assert.equal(bytes.readInt16LE(44), 0);
    assert.equal(bytes.readInt16LE(bytes.length - 2), 0);
    assert.ok(bytes.subarray(44).some(Boolean));
  }
  const r = { ...W.riffDefault(), drums: false, notes: Array(16).fill(0) };
  assert.ok(W.bass.samples(r).every((v) => v === 0));
  r.notes[0] = 1;
  assert.ok(W.bass.samples(r).some((v) => Math.abs(v) > 0.2));
});
test('Stary zapis otrzymuje ustawienia basu, a uszkodzony riff jest odrzucany', () => {
  const s = W.fresh(T);
  delete s.riff;
  assert.deepEqual(roundtrip(s).riff, W.riffDefault());
  for (const [, bpm, notes] of W.bass.examples) {
    s.riff = { ...W.riffDefault(), saved: true, use: true, notes, bpm };
    assert.deepEqual(roundtrip(s), s);
  }
  for (const change of [
    { bpm: 181 },
    { bpm: 59 },
    { drums: 1 },
    { use: 3 },
    { saved: false },
    { notes: [1, 2] },
    { notes: Array(16).fill(0) },
    { notes: Array(16).fill(53) },
  ]) {
    assert.throws(() => roundtrip({ ...s, riff: { ...s.riff, ...change } }));
  }
});

test('Projekt klasy zalicza wcześniejsze wyniki, odblokowuje strój tylko raz i zachowuje go po prestiżu', () => {
  let g = game();
  assert.equal(g.project, 0);
  assert.throws(() => roundtrip({ ...g.s, skin: 21 }));
  W.games.forEach((v, i) => g.play(T, i, v.goal));
  assert.equal(g.project, 1);
  g.s.riff.saved = true;
  g.s.aura.uses[1] = 1;
  g.s.ks.copied = 10;
  g.s.aura.uses[4] = 1;
  g.s.guest.left = 0;
  g.finish();
  assert.equal(g.project, 5);
  assert.ok(!W.wearable(g.s, 21));
  g.visit(T, 0);
  assert.equal(g.project, 6);
  assert.ok(W.wearable(g.s, 21));
  assert.equal(W.memeSubject(21).path, 'assets/forms/21.webp');
  g.s.skin = 21;
  g.s.l[0] = g.s.best = 8;
  g.finish();
  assert.equal(g.events.filter((e) => e.kind === 'finale').length, 1);
  g = new W.Game(roundtrip(g.s));
  g.reset(T);
  assert.ok(W.wearable(g.s, 21));
  assert.equal(g.project, 6);
  assert.ok(!g.events.some((e) => e.kind === 'finale'));
});
