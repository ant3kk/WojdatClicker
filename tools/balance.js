/*
 * Symulacja ekonomii bez przeglądarki. Używa wyłącznie akcji dostępnych w grze.
 * node tools/balance.js [klików/s] [mix|casual|bulk|solo|trials]
 */
'use strict';
require('../src/content.js');
require('../src/chat.js');
require('../src/studio.js');
require('../src/engine.js');
require('../src/challenge.js');
const W = globalThis.WC;
const start = Date.UTC(2026, 0, 1, 10);
const modes = ['casual', 'mix', 'solo', 'bulk', 'trials'];

function efficiency(e, speed) {
  const uptime = e.duration / (e.duration + (1000 * e.limit) / Math.max(1, speed));
  return e.rate + speed * e.tap * (1 + e.crit * 0.02) * (1 + (e.combo - 1) * uptime);
}
function invest(g, t, speed, mode) {
  const s = g.s;
  const next = W.price(0, s.l[0]);
  const estimate = efficiency(g.e, speed);
  const options = [];
  for (let i = 1; i < W.items.length; i++) {
    if (mode === 'crew' && !W.crew.includes(i)) continue;
    const levels = s.l.slice(),
      price = W.price(i, levels[i]);
    if (!Number.isFinite(price)) continue;
    levels[i]++;
    const pet = s.pet === -1 && i >= 3 && i <= 5 ? i : s.pet;
    const ks = { ...s.ks, mode: Number(speed > 0 && levels[9] > 0) };
    const e = W.economy({ ...s, pet, ks }, levels, g.totalBadges);
    const gain = efficiency(e, speed) - estimate;
    if (gain > 0 || mode === 'casual') options.push({ i, price, roi: price / gain });
  }
  if (mode === 'casual') {
    const good = options.filter((x) => x.price <= s.cash && x.price <= next * 0.2);
    if (good.length) g.buy(t, good[Math.floor(g.rng() * good.length)].i);
  } else if (mode !== 'solo') {
    options.sort((a, b) => a.roi - b.roi);
    const top = options[0];
    if (top && (top.roi < (next - s.cash) / estimate + 45 || top.price < next * 0.04))
      g.buy(t, top.i, mode === 'bulk' ? 10 : 1);
  }
}
function term(g, started, speed, mode, limit) {
  const s = g.s,
    first = s.clicks,
    output = [];
  let previous = 0;
  for (let sec = 1; sec <= 4 * 3600; sec++) {
    const t = started + sec * 1000;
    const taps = mode === 'idle' ? Math.min(speed, 67 - s.clicks + first) : speed;
    for (let i = 0; i < taps; i++) g.click(t - 1000 + Math.round(((i + 1) * 1000) / taps));
    g.step(t);
    if (mode !== 'casual' && mode !== 'solo') {
      if (s.l[9] && s.ks.mode !== Number(taps > 0)) g.mood(t, Number(taps > 0));
      if (s.aura.charge === 67) {
        for (const who of mode === 'idle' ? [1] : [3, 0]) {
          if (g.cast(t, who)) break;
        }
      }
      if (!s.guest.left) g.visit(t, taps ? 1 : 0);
      if (sec % 10 === 0) g.claim(t);
      g.bell(t);
      if (sec % 4 === 0) g.ring(t);
    }
    g.events.length = 0;
    if (sec % 3 !== 0) continue;
    if (g.buy(t, 0).can) {
      output.push({
        forma: s.l[0],
        sekunda: sec,
        od_poprzedniej: sec - previous,
        klik: g.e.tap,
        automat: g.e.rate,
        poziomy: s.l.join('/'),
      });
      previous = sec;
      if (s.l[0] === limit) return { end: t, output, clicks: s.clicks - first, seconds: sec };
    }
    invest(g, t, taps, mode);
  }
  return { end: null, output, clicks: s.clicks - first, seconds: 4 * 3600 };
}
function simulate(speed = 3, mode = 'mix') {
  if (!Number.isInteger(speed) || speed < 1 || speed > 30 || !modes.includes(mode))
    throw Error('Podaj całkowite tempo od 1 do 30 i tryb ' + modes.join(', ') + '.');
  const g = new W.Game(W.fresh(start), W.seeded(67));
  if (mode === 'trials') {
    // Pierwszy semestr od zera. Każda próba zaczyna się od tej samej kopii stanu po prestiżu.
    const first = term(g, start, speed, 'mix', 8);
    if (!first.end || !g.reset(first.end)) throw Error('Nie udało się dotrzeć do prestiżu.');
    return ['bulk', 'idle', 'crew'].map((strategy, i) => {
      const p = new W.Game(JSON.parse(JSON.stringify(g.s)), W.seeded(63 + i));
      p.talent(first.end, strategy === 'idle' ? 1 : 0);
      const result = term(p, first.end, speed, strategy, 8);
      return {
        próba: W.trials[i][1],
        sekundy: result.seconds,
        kliki: result.clicks,
        zdobyty_motyw: (p.s.term.won & (1 << i)) !== 0,
        poziomy: p.s.l.join('/'),
      };
    });
  }
  const result = term(g, start, speed, mode, W.MAX_FORM);
  return { ...result, buys: g.s.buys, level: g.s.l[0] };
}
if (require.main === module) {
  const mode = process.argv[3] || 'mix';
  const trial = simulate(Number(process.argv[2] || 3), mode);
  if (mode === 'trials') console.table(trial);
  else {
    console.table(trial.output);
    if (trial.end)
      console.log('Czas gry do ostatniej formy (min)', (trial.seconds / 60).toFixed(1), 'Zakupy', trial.buys);
    else console.log('Po 4 godzinach ukończono formę', trial.level);
  }
}
module.exports = { simulate };
