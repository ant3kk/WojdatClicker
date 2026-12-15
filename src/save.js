(function (W) {
    'use strict';
    const KEY = 'wojdat.v2',
      PREV = KEY + '.poprzedni',
      OLD = 'wojdat.v1',
      AUTO = KEY + '.auto';
    const check = (test) => {
      if (!test) throw new Error('Zapis jest uszkodzony lub pochodzi z innej wersji gry.');
    };
    function number(n, min = 0, max = W.cap, integer = true) {
      check(Number.isFinite(n) && (!integer || Number.isInteger(n)) && n >= min && n <= max);
      return n;
    }
    function bool(b) {
      check(typeof b === 'boolean');
      return b;
    }
    function list(a, size, validator) {
      check(Array.isArray(a) && size === a.length);
      return a.map((n, i) => validator(n, i));
    }
    // Uzupełniamy tylko brakujące końcowe pola wydanych wersji.
    function extended(a, size, validator, oldest = size - 1) {
      if (Array.isArray(a) && a.length >= oldest && a.length < size)
        a = [...a, ...Array(size - a.length).fill(0)];
      return list(a, size, validator);
    }
    function migrate(data, t) {
      const s = W.fresh(t);
      const old = list(data.l, 9, (x) => number(x, 0, 500));
      // Dawne poziomy kciuka dają stały bonus, nowe formy pozostają do zdobycia.
      s.veteran = old[0];
      for (let i = 1; i < old.length; i++) {
        s.l[i] = Math.min(W.limits[i], old[i]);
        if (i >= 3 && i <= 5 && s.l[i]) {
          s.pet = i;
          s.petMask |= 1 << (i - 3);
        }
      }
      s.cash = Math.floor(number(data.cash, 0, W.cap, false));
      s.buys = old.reduce((x, y) => x + y, 0);
      s.earned = s.cash;
      s.legacyMissions = number(data.mission, 1) - 1;
      s.clicks = number(data.clicks);
      s.guest.left = Math.max(0, 113 - s.clicks);
      s.aura.charge = Math.min(67, s.clicks);
      s.time = s.created = Math.min(t, number(data.time, 0, 8.64e15));
      s.daily = W.makeDay(s, t);
      s.settings.sound = bool(data.sound);
      return s;
    }
    function decode(raw, t = Date.now()) {
      check(typeof raw === 'string' && raw.length <= 65536);
      let data;
      try {
        data = JSON.parse(raw);
      } catch {
        check(false);
      }
      check(data && typeof data === 'object');
      if (data.version === undefined && Array.isArray(data.l)) return migrate(data, t);
      check(data.version === 2);
      const s = W.fresh(t);
      for (const k of [
        'cash',
        'earned',
        'veteran',
        'mission',
        'clicks',
        'buys',
        'bells',
        'combos',
        'crits',
        'games',
        'trips',
        'days',
        'resets',
        'stars',
        'legacyMissions',
      ]) {
        s[k] = number(data[k]);
      }
      for (const k of ['duels', 'soloWins', 'reaction']) s[k] = number(data[k] ?? 0);
      s.time = Math.min(t, number(data.time, 0, 8.64e15));
      s.created = Math.min(s.time, number(data.created, 0, 8.64e15));
      s.fraction = number(data.fraction, 0, 1, false);
      s.l = extended(data.l, W.items.length, (v, i) => number(v, 0, W.limits[i]), 9);
      s.best = number(data.best, s.l[0], W.MAX_FORM);
      s.pet = number(data.pet, -1, 5);
      s.petMask = number(data.petMask, 0, 7);
      check(s.pet === -1 || (s.pet >= 3 && s.l[s.pet] > 0));
      s.talents = list(data.talents, W.talents.length, (v, i) => number(v, 0, W.talents[i][3]));
      check(W.starsLeft(s) >= 0);
      check(Array.isArray(data.stickers) && data.stickers.length <= W.stickers.length);
      s.stickers = data.stickers.map((v) => number(v, 0, W.stickers.length - 1));
      check(new Set(s.stickers).size === s.stickers.length);
      s.records = extended(data.records, W.games.length, (v, i) => number(v, 0, W.games[i].max), 4);
      s.wins = extended(data.wins, W.games.length, (v) => number(v), 4);
      if (data.riff !== undefined) {
        check(W.validRiff(data.riff));
        const { notes, bpm, drums, saved, use } = data.riff;
        s.riff = { notes: notes.slice(), bpm, drums, saved, use };
      }
      if (data.guest !== undefined) {
        const guest = data.guest;
        check(guest && typeof guest === 'object');
        s.guest.left = number(guest.left, 0, 467);
        s.guest.boost = number(guest.boost, 0, 33);
        s.guest.visits = number(guest.visits);
        check(!s.guest.boost || (s.guest.visits > 0 && s.guest.left > 0));
      } else s.guest.left = Math.max(0, 113 - s.clicks);
      if (data.ks !== undefined) {
        const k = data.ks;
        check(k && typeof k === 'object');
        s.ks.mode = number(k.mode, 0, 1);
        s.ks.copies = number(k.copies, 0, 67);
        s.ks.partial = number(k.partial, 0, 1999);
        s.ks.copied = number(k.copied);
        s.ks.switches = number(k.switches);
        s.ks.best = number(k.best, s.l[9], W.limits[9]);
        check(s.l[9] > 0 || !(s.ks.mode || s.ks.copies || s.ks.partial));
      } else s.ks.best = s.l[9];
      if (data.term !== undefined) {
        const r = data.term;
        check(r && typeof r === 'object');
        s.term.start = Math.min(t, number(r.start, 0, 8.64e15));
        s.term.base = number(r.base, 0, s.clicks);
        s.term.won = number(r.won, 0, 7);
        s.term.fastest = number(r.fastest, 0, 8.64e15);
        s.term.fewest = number(r.fewest, -1);
        s.term.last = r.last === null ? null : list(r.last, 3, (v, i) => (i === 2 ? bool(v) : number(v)));
        check(W.hasTheme(s, data.theme));
        s.theme = data.theme;
      } else if (s.resets) {
        // Przed wprowadzeniem prób nie zapisywaliśmy klików na początku semestru.
        s.term.base = 0;
        s.term.start = s.created;
      }
      if (data.aura) {
        s.aura.charge = number(data.aura.charge, 0, 67);
        s.aura.until = Math.min(t + 10000, number(data.aura.until, 0, 8.64e15));
        s.aura.hits = number(data.aura.hits, 0, 21);
        s.aura.uses = extended(data.aura.uses, W.crew.length, (v) => number(v), 3);
        check(!s.aura.hits || s.aura.until <= t);
      } else s.aura.charge = Math.min(67, s.clicks);
      if (data.replies)
        s.replies = list(data.replies, W.forms.length, (v, i) => number(v, 0, i <= s.best ? 2 : 0));
      check(data.skin === -1 || W.wearable(s, data.skin));
      s.skin = data.skin;
      if (data.trip !== null) {
        check(data.trip && typeof data.trip === 'object');
        const id = number(data.trip.id, 0, W.trips.length - 1);
        const end = Math.min(number(data.trip.end, 0, 8.64e15), t + W.trips[id][1] * 1000);
        s.trip = { id, end, amount: number(data.trip.amount), pet: number(data.trip.pet, 3, 5) };
      }
      check(data.daily && data.settings);
      s.daily = {
        code: Math.min(W.day(t), number(data.daily.code, -100000000, 100000000)),
        base: list(data.daily.base, W.keys.length, (v, i) => number(v, 0, s[W.keys[i]])),
        claimed: list(data.daily.claimed, 3, bool),
      };
      for (const k of Object.keys(s.settings)) {
        s.settings[k] = k === 'volume' ? number(data.settings.volume, 0, 100) : bool(data.settings[k]);
      }
      return s;
    }
    class Store {
      constructor(storage) {
        this.storage = storage;
        this.available = !!storage;
        this.last = null;
        this.conflict = false;
        this.nextAuto = 0;
        this.warning = '';
      }
      get(key) {
        if (!this.available) return null;
        try {
          return this.storage.getItem(key);
        } catch {
          this.available = false;
          return null;
        }
      }
      load(t = Date.now()) {
        this.last = this.get(KEY);
        const old = this.get(OLD);
        const auto = this.get(AUTO);
        const copy = this.get(PREV);
        for (const [text, source] of [
          [this.last, 'current'],
          [auto, 'auto'],
          [copy, 'copy'],
          [old, 'v1'],
        ]) {
          if (text === null) continue;
          try {
            const s = decode(text, t);
            if (source === 'v1')
              this.warning = 'Przeniesiono zapis v1. Stare poziomy Wojdata dają stały bonus do kliku.';
            if (source === 'auto' || source === 'copy')
              this.warning = 'Odzyskano ostatnią działającą kopię zapisu.';
            return s;
          } catch {
            this.warning = 'Nie udało się odczytać starego zapisu. Rozpoczynasz nową grę.';
          }
        }
        return W.fresh(t);
      }
      changed() {
        if (this.available && this.get(KEY) !== this.last && this.available) this.conflict = true;
        return this.conflict;
      }
      save(s, manual = false) {
        if (!this.available || this.changed()) return false;
        const raw = JSON.stringify(s);
        try {
          if (manual && this.last) this.storage.setItem(PREV, this.last);
          if (this.last && s.time >= this.nextAuto) {
            let valid = false;
            try {
              decode(this.last, s.time);
              valid = true;
            } catch {}
            if (valid) this.storage.setItem(AUTO, this.last);
            this.nextAuto = s.time + 30000;
          }
          this.storage.setItem(KEY, raw);
          this.last = raw;
          return true;
        } catch {
          this.available = false;
          return false;
        }
      }
      prior() {
        return this.get(PREV);
      }
    }
    Object.assign(W, { Store, decode, KEY });
  })(globalThis.WC);
  