/*
 * Silnik nie zna przeglądarki. Czas w ms i losowość można kontrolować w testach.
 * Wszystkie operacje ekonomiczne wykonujemy tu, także te z minigier.
 */
(function (W) {
    'use strict';
    const MAX_FORM = W.forms.length - 1;
    const limits = [MAX_FORM, 250, 250, 250, 250, 250, 120, 120, 10, 250, 25];
    const keys = ['clicks', 'buys', 'bells', 'games', 'trips', 'combos', 'crits'];
    const cap = 1e80;
    const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
    const day = (time) => {
      const d = new Date(time);
      return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
    };
    const makeDay = (s, t) => ({
      code: day(t),
      base: keys.map((k) => s[k]),
      claimed: [false, false, false],
    });
    const petCount = (n) => (n & 1) + ((n >> 1) & 1) + ((n >> 2) & 1);
    // Osobny licznik dotyczy tylko powtórnych semestrów. Pierwsza gra jest bez presji czasu.
    function term() {
      return { start: 0, base: 0, won: 0, fastest: 0, fewest: -1, last: null };
    }
    function trialResults(s, t) {
      const r = s.term;
      if (r.last) return r.last;
      return [r.start ? Math.max(0, t - r.start) : 0, s.clicks - r.base, !s.l.slice(3, 9).some(Boolean)];
    }
    function hasTheme(s, i) {
      return (
        i === 0 || (Number.isInteger(i) && i >= 1 && i <= W.trials.length && !!(s.term.won & (1 << (i - 1))))
      );
    }
    function fresh(t = Date.now()) {
      const s = {
        version: 2,
        time: t,
        created: t,
        cash: 0,
        fraction: 0,
        earned: 0,
        veteran: 0,
        l: Array(W.items.length).fill(0),
        best: 0,
        skin: -1,
        mission: 0,
        pet: -1,
        petMask: 0,
        clicks: 0,
        buys: 0,
        bells: 0,
        combos: 0,
        crits: 0,
        games: 0,
        trips: 0,
        days: 0,
        term: term(),
        theme: 0,
        riff: W.riffDefault(),
        guest: { left: 113, visits: 0, boost: 0 },
        ks: { mode: 0, copies: 0, partial: 0, copied: 0, switches: 0, best: 0 },
        aura: { charge: 0, until: 0, hits: 0, uses: Array(W.crew.length).fill(0) },
        duels: 0,
        soloWins: 0,
        reaction: 0,
        resets: 0,
        stars: 0,
        talents: Array(6).fill(0),
        trip: null,
        stickers: [],
        replies: Array(W.forms.length).fill(0),
        records: Array(W.games.length).fill(0),
        wins: Array(W.games.length).fill(0),
        legacyMissions: 0,
        settings: { sound: true, music: false, volume: 45, motion: true, jokes: true, contrast: false },
      };
      s.daily = makeDay(s, t);
      return s;
    }
    function metrics(s) {
      return {
        ...s,
        night: s.aura.uses[4],
        visits: s.guest.visits,
        codeScore: s.records[5],
        walkScore: s.records[6],
        ksBest: s.ks.best,
        copied: s.ks.copied,
        switches: s.ks.switches,
        casts: s.aura.uses.reduce((a, b) => a + b, 0),
        casters: s.aura.uses.filter(Boolean).length,
        chats: s.replies.filter(Boolean).length,
        skins: W.secrets.filter((f) => f.open(s)).length,
        pets: petCount(s.petMask),
        stickers: s.stickers.length,
        cards: W.games.filter((g, i) => s.records[i] >= g.goal).length,
        perfect: W.games.filter((g, i) => s.records[i] === g.max).length,
      };
    }
    function badges(s) {
      const m = metrics(s);
      return W.badges.map(([k, n]) => m[k] >= n);
    }
    function formPrice(level) {
      return W.forms[level + 1]?.cost ?? Infinity;
    }
    function price(i, l) {
      if (l >= limits[i]) return Infinity;
      if (i === 0) return formPrice(l);
      return Math.ceil(
        W.items[i].price * (i === 8 ? 2.4 : i === 10 ? 1.72 : i === 6 || i === 7 ? 1.48 : 1.34) ** l
      );
    }
    // Żądana paczka to górny limit liczby kupowanych poziomów.
    // Jeżeli brakuje monet, zawsze pokazujemy cenę najbliższego poziomu.
    function quote(s, i, pack = 1) {
      const l = s.l[i],
        first = price(i, l);
      if (!Number.isFinite(first)) return { n: 0, cost: 0, full: true, can: false };
      if (i === 0 || pack === 1 || s.cash < first) return { n: 1, cost: first, can: s.cash >= first };
      let n = 0,
        cost = 0;
      while (n < pack && l + n < limits[i]) {
        const p = price(i, l + n);
        if (p > s.cash - cost) break;
        cost += p;
        n++;
      }
      return { n, cost, can: n > 0 };
    }
    const base = (i, l) => W.items[i].effect * l * 1.5 ** Math.floor(l / 10);
    const spend = (l) => (l * (l + 1)) / 2;
    const starsLeft = (s) => s.stars - s.talents.reduce((total, x) => total + spend(x), 0);
    const prestige = (s) => [1, 2, 3, 5, 8, 13, 21, 34, 55][s.l[0] - 8] || 0;
    function economy(s, l = s.l, n = badges(s).filter(Boolean).length) {
      const albums = W.games.filter((g, i) => s.records[i] >= g.goal).length;
      const bonus =
        1 + 0.01 * n + 0.02 * s.stickers.length + 0.03 * albums + 0.01 * s.replies.filter(Boolean).length;
      const mult = bonus * (1 + s.stars * 0.05);
      const ks = base(9, l[9] || 0);
      const tap =
        (1 + (s.ks.mode ? ks * 2 : 0) + s.veteran + base(2, l[2]) + base(4, l[4])) * (1 + l[6] * 0.25);
      const idle = ((s.ks.mode ? 0 : ks) + base(1, l[1]) + base(3, l[3]) + base(5, l[5])) * (1 + l[7] * 0.5);
      const power = mult * 1.7 ** l[0];
      return {
        tap: Math.round(tap * power * (1 + s.talents[0] * 0.3) * (s.pet === 4 ? 1.25 : 1)),
        rate: Math.round(idle * power * (1 + s.talents[1] * 0.4) * (s.pet === 3 ? 1.3 : 1)),
        duration: (8 + l[8] * 2) * 1000,
        limit: 20 - s.talents[2] * 2,
        combo: ((s.pet === 5 ? 15 : 10) + (l[10] || 0)) / 5,
        crit: 5 + s.talents[3] * 2,
        hours: 2 + s.talents[4] * 2,
        bonus: Math.round((bonus - 1) * 100),
      };
    }
    function dailyList(s) {
      const ids = [
        [0, 1],
        [2, 3, 4],
        [5, 6],
      ];
      return ids.map((pool, i) => {
        const index = pool[Math.abs(s.daily.code + i * 7 + Math.floor(s.daily.code / (i + 3))) % pool.length];
        const [key, target, label] = W.daily[index];
        const current = s[key] - s.daily.base[keys.indexOf(key)];
        return {
          key,
          target,
          label,
          current,
          claimed: s.daily.claimed[i],
          ready: current >= target && !s.daily.claimed[i],
        };
      });
    }
    function quest(s, e) {
      let [key, target, label, amount] = W.missions[s.mission] || [];
      if (!key) {
        // Poprzeczka rośnie od stałych progów. Kupno ulepszeń nigdy nie odsuwa celu.
        const k = s.mission - W.missions.length;
        const round = Math.floor(k / 3) + 1;
        const recipe = [
          ['clicks', 200 + round * 150],
          ['buys', 100 + round * 25],
          ['earned', Math.round(4e7 * 1.6 ** Math.min(300, round))],
        ];
        [key, target] = recipe[k % 3];
        label = W.metrics[key];
        amount = 0;
      }
      const current = s[key],
        reward = Math.max(amount, s.mission < 5 ? 0 : e.tap * 12 + e.rate * 4);
      return { key, target, label, current, reward, ready: current >= target };
    }
  
    class Game {
      constructor(state = fresh(), rng = Math.random) {
        this.s = state;
        this.rng = rng;
        this.events = [];
        this.resetTimers();
        this.update();
      }
      resetTimers() {
        this.streak = 0;
        this.lastTap = -Infinity;
        this.comboEnd = 0;
        this.comboLength = 0;
        this.bellDue = this.s.time + 29000;
        this.bellEnd = 0;
      }
      update() {
        this.project = W.projectCount(this.s);
        this.badges = badges(this.s);
        this.totalBadges = this.badges.filter(Boolean).length;
        this.e = economy(this.s, this.s.l, this.totalBadges);
      }
      finish() {
        const old = this.badges,
          parts = this.project;
        this.update();
        if (parts < W.project.length && this.project === W.project.length) this.events.push({ kind: 'finale' });
        const gained = this.badges.map((b, i) => (b && !old[i] ? i : -1)).filter((i) => i >= 0);
        if (gained.length) this.events.push({ kind: 'badges', gained });
      }
      add(value) {
        const s = this.s,
          n = clamp(Math.floor(value), 0, cap);
        s.cash = Math.min(cap, s.cash + n);
        s.earned = Math.min(cap, s.earned + n);
        return n;
      }
      step(t) {
        const s = this.s;
        const elapsed = clamp((t - s.time) / 1000, 0, this.e.hours * 3600);
        // Przy korekcie zegara wstecz nie płacimy ponownie za ten sam okres.
        s.time = Math.max(t, s.time);
        if (day(t) > s.daily.code) {
          s.daily = makeDay(s, t);
          this.events.push({ kind: 'day' });
        }
        if (t - this.lastTap > 1200) this.streak = 0;
        // Dwie sekundy drzemki to jedna kopia. Nie usuwaj nadwyżki z Turbo Ksero.
        if (elapsed && s.l[9] && !s.ks.mode && s.ks.copies < 30) {
          const ms = s.ks.partial + Math.round(elapsed * 1000);
          s.ks.copies = Math.min(30, s.ks.copies + Math.floor(ms / 2000));
          s.ks.partial = s.ks.copies === 30 ? 0 : ms % 2000;
        }
        if (!elapsed || !this.e.rate) return 0;
        // Millimonety eliminują błąd dodawania np. dziesięciu porcji po 0,1.
        const milli = Math.round(elapsed * 1000) * this.e.rate + Math.round(s.fraction * 1000);
        s.fraction = (milli % 1000) / 1000;
        const n = this.add(milli / 1000);
        if (n) this.finish();
        return n;
      }
      active(t) {
        return t < this.comboEnd;
      }
      boosted(t) {
        return this.s.aura.until > t;
      }
      canCast(t, i) {
        const s = this.s;
        return (
          Number.isInteger(i) &&
          i >= 0 &&
          i < W.crew.length &&
          s.aura.charge === 67 &&
          !this.boosted(t) &&
          !s.aura.hits &&
          (i === 0 || s.l[W.crew[i]] > 0) &&
          (i !== 3 || s.ks.copies < 67)
        );
      }
      cast(t, i) {
        this.step(t);
        if (!this.canCast(t, i)) return null;
        const a = this.s.aura;
        a.charge = 0;
        a.uses[i]++;
        let amount = 0;
        if (i === 0) a.until = t + 10000;
        if (i === 1) amount = this.add(this.e.rate * 45);
        if (i === 2) a.hits = 21;
        if (i === 4) {
          if (!this.active(t)) {
            this.comboEnd = t;
            this.comboLength = 0;
            this.streak = 0;
            this.s.combos++;
          }
          this.comboEnd += 20000;
          this.comboLength += 20000;
        }
        if (i === 3) {
          if (!this.s.ks.mode) this.s.ks.switches++;
          Object.assign(this.s.ks, { mode: 1, copies: 67, partial: 0 });
        }
        this.finish();
        return { i, amount };
      }
      hasCopy() {
        return this.s.ks.mode === 1 && this.s.ks.copies > 0 && this.s.l[9] > 0;
      }
      // Premie na określoną liczbę kliknięć nie obejmują dzwonka, misji ani minigier.
      tapPower(t, perHit = true) {
        return (
          Math.round(this.e.tap * (this.active(t) ? this.e.combo : 1)) *
          (this.boosted(t) ? 3 : 1) *
          (perHit && this.hasCopy() ? 2 : 1) *
          (perHit && this.s.guest.boost ? 2 : 1)
        );
      }
      visitPrize() {
        return this.e.tap * 33 + this.e.rate * 45;
      }
      visit(t, choice) {
        this.step(t);
        const note = this.s.guest;
        if (note.left || (choice !== 0 && choice !== 1)) return null;
        note.visits++;
        note.left = 267 + Math.floor(this.rng() * 201);
        const amount = choice === 0 ? this.add(this.visitPrize()) : 0;
        if (choice === 1) note.boost = 33;
        this.finish();
        return { amount, hits: note.boost };
      }
      mood(t, mode) {
        this.step(t);
        const k = this.s.ks;
        if (!this.s.l[9] || (mode !== 0 && mode !== 1) || k.mode === mode) return false;
        k.mode = mode;
        k.switches++;
        this.finish();
        return true;
      }
      startTerm(t) {
        if (this.s.resets && !this.s.term.start) this.s.term.start = t;
      }
      completeTerm(t) {
        const s = this.s,
          r = s.term;
        if (!s.resets || s.l[0] !== 8 || r.last) return;
        r.last = trialResults(s, t);
        const [duration, clicks, clean] = r.last;
        r.fastest = r.fastest ? Math.min(r.fastest, Math.max(1, duration)) : Math.max(1, duration);
        r.fewest = r.fewest === -1 ? clicks : Math.min(r.fewest, clicks);
        const earned = (duration <= 367000 ? 1 : 0) | (clicks <= 67 ? 2 : 0) | (clean ? 4 : 0);
        const unlocked = W.trials.filter((_, i) => earned & ~r.won & (1 << i));
        r.won |= earned;
        if (unlocked.length) this.events.push({ kind: 'theme', unlocked });
      }
      theme(i) {
        if (!hasTheme(this.s, i)) return false;
        this.s.theme = i;
        return true;
      }
      click(t) {
        this.step(t);
        this.startTerm(t);
        const s = this.s,
          crit = s.aura.hits > 0 || (s.clicks >= 20 && this.rng() * 100 < this.e.crit);
        if (s.aura.hits) s.aura.hits--;
        s.aura.charge = Math.min(s.aura.charge + 1, 67);
        const copied = this.hasCopy();
        const amount = this.add(this.tapPower(t) * (crit ? 3 : 1));
        if (copied) {
          s.ks.copies--;
          s.ks.copied++;
        }
        const guestBoost = !!s.guest.boost;
        if (guestBoost) s.guest.boost--;
        const arrived = s.guest.left > 0 && --s.guest.left === 0;
        s.clicks++;
        if (crit) s.crits++;
        this.lastTap = t;
        let combo = false;
        if (!this.active(t) && ++this.streak >= this.e.limit) {
          this.streak = 0;
          this.comboLength = this.e.duration;
          this.comboEnd = t + this.comboLength;
          s.combos++;
          combo = true;
        }
        this.finish();
        return { amount, crit, combo, copied, guestBoost, arrived };
      }
      // Złoty dzwonek nie pojawia się za otwartym oknem minigry.
      bell(t) {
        if (!this.s.clicks || t < this.bellDue) return;
        this.bellEnd = t + 7000;
        this.bellDue = t + 31000 + Math.floor(this.rng() * 10000);
      }
      ring(t) {
        this.step(t);
        if (t >= this.bellEnd) return 0;
        this.bellEnd = 0;
        this.s.bells++;
        const amount = this.add(this.tapPower(t, false) * 15 + this.e.rate * 10);
        this.finish();
        return amount;
      }
      buy(t, i, pack = 1) {
        this.step(t);
        const s = this.s,
          q = quote(s, i, pack);
        if (!q.can) return q;
        this.startTerm(t);
        s.cash -= q.cost;
        s.buys += q.n;
        s.l[i] += q.n;
        if (i === 9) s.ks.best = Math.max(s.ks.best, s.l[9]);
        if (i === 0) {
          s.best = Math.max(s.best, s.l[0]);
          this.completeTerm(t);
          // Awans zawsze pokazuje nową formę, nawet po przymierzeniu starszego stroju.
          s.skin = -1;
        }
        if (i >= 3 && i <= 5) {
          s.petMask |= 1 << (i - 3);
          if (s.pet === -1) s.pet = i;
        }
        this.finish();
        return q;
      }
      choosePet(t, i) {
        this.step(t);
        if (i !== -1 && (!Number.isInteger(i) || i < 3 || i > 5 || !this.s.l[i])) return false;
        this.s.pet = i;
        this.finish();
        return true;
      }
      mission() {
        return quest(this.s, this.e);
      }
      claim(t) {
        this.step(t);
        const q = this.mission();
        if (!q.ready) return 0;
        this.s.mission++;
        this.add(q.reward);
        this.finish();
        return q.reward;
      }
      dailyPrize() {
        return Math.max(100, this.e.tap * 25 + this.e.rate * 12);
      }
      claimDaily(t, i) {
        this.step(t);
        const s = this.s;
        if (!dailyList(s)[i]?.ready) return 0;
        s.daily.claimed[i] = true;
        const full = s.daily.claimed.every(Boolean);
        if (full) s.days++;
        const amount = this.add(this.dailyPrize() * (full ? 2 : 1));
        this.finish();
        return amount;
      }
      tripPrize(i) {
        const duration = W.trips[i][1];
        return Math.floor((this.e.tap + this.e.rate * 0.5) * duration * [0.5, 0.32, 0.2][i]);
      }
      send(t, i) {
        this.step(t);
        const s = this.s;
        if (s.trip || s.pet === -1 || !W.trips[i]) return false;
        // Wartość zamrożona w chwili wyjścia, pet zachowuje wszystkie bonusy.
        s.trip = { pet: s.pet, id: i, end: t + W.trips[i][1] * 1000, amount: this.tripPrize(i) };
        return true;
      }
      collect(t) {
        this.step(t);
        const s = this.s;
        if (!s.trip || t < s.trip.end) return null;
        const { amount, id } = s.trip;
        const loot = [];
        let missing = W.stickers.map((_, i) => i).filter((i) => !s.stickers.includes(i));
        for (let j = 0; j < W.trips[id][2] && missing.length; j++) {
          const [item] = missing.splice(Math.floor(this.rng() * missing.length), 1);
          s.stickers.push(item);
          loot.push(item);
        }
        s.trip = null;
        s.trips++;
        this.add(amount);
        this.finish();
        return { amount, loot };
      }
      reply(t, i, choice) {
        this.step(t);
        const s = this.s;
        if (!Number.isInteger(i) || i < 0 || i > s.best || s.replies[i] || ![1, 2].includes(choice))
          return false;
        s.replies[i] = choice;
        this.finish();
        return true;
      }
      play(t, i, score) {
        this.step(t);
        const s = this.s,
          game = W.games[i];
        if (!game || !Number.isInteger(score) || score < 0 || score > game.max) return null;
        const previous = s.records[i];
        const card = previous < game.goal && score >= game.goal;
        s.games++;
        s.wins[i]++;
        s.records[i] = Math.max(previous, score);
        const prize = Math.round(((this.e.tap * 40 + this.e.rate * 15) * score) / game.max);
        const amount = this.add(prize + (card ? this.e.tap * 25 + this.e.rate * 10 : 0));
        this.finish();
        return { score, amount, previous, card };
      }
      duel(t, m) {
        this.step(t);
        const s = this.s;
        if (m.phase !== 'end' || m.paid) return 0;
        m.paid = true;
        s.duels++;
        if (m.record && (!s.reaction || m.record < s.reaction)) s.reaction = m.record;
        const win = m.solo && m.winner === 0;
        if (win) s.soloWins++;
        const amount = win ? this.add(this.e.tap * 25 + this.e.rate * 12) : 0;
        this.finish();
        return amount;
      }
      reset(t) {
        this.step(t);
        const s = this.s,
          amount = prestige(s);
        if (!amount) return 0;
        s.stars += amount;
        s.resets++;
        s.term.start = 0;
        s.term.base = s.clicks;
        s.term.last = null;
        Object.assign(s.ks, { mode: 0, copies: 0, partial: 0 });
        s.l.fill(0);
        s.pet = -1;
        s.skin = -1;
        s.aura.charge = s.aura.hits = s.aura.until = 0;
        s.cash = W.startMoney[s.talents[5]];
        s.fraction = 0;
        this.resetTimers();
        this.finish();
        return amount;
      }
      talent(t, i) {
        this.step(t);
        const s = this.s,
          n = s.talents[i];
        if (!W.talents[i] || n >= W.talents[i][3] || starsLeft(s) < n + 1) return false;
        s.talents[i]++;
        if (i === 5) this.add(W.startMoney[n + 1] - W.startMoney[n]);
        this.finish();
        return true;
      }
    }
    Object.assign(W, {
      Game,
      fresh,
      limits,
      MAX_FORM,
      clamp,
      day,
      makeDay,
      keys,
      metrics,
      badgeFlags: badges,
      quote,
      economy,
      base,
      price,
      trialResults,
      hasTheme,
      starsLeft,
      prestige,
      dailyList,
      cap,
    });
  })(globalThis.WC);
  