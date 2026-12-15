/*
 * Wyzwanie odtwarza planszę z liczby startowej. Kod nie niesie zapisu ani danych osoby.
 * Numer po W wersjonuje układ kart, reguły i algorytm losowania.
 */
(function (W) {
    'use strict';
    function seeded(seed) {
      // 32-bitowy generator, identyczny we wszystkich obsługiwanych przeglądarkach.
      let x = seed >>> 0;
      return function () {
        x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
        return x / 4294967296;
      };
    }
    function roundSeed() {
      return Math.floor(Math.random() * 4294967296);
    }
    function checkDigits(s) {
      let n = 1;
      for (const c of s) n = (n * 31 + c.charCodeAt(0)) % 97;
      return String(n).padStart(2, '0');
    }
    function encodeChallenge(id, seed, score) {
      if (
        !Number.isInteger(id) ||
        !W.games[id] ||
        !Number.isInteger(seed) ||
        seed < 0 ||
        seed > 0xffffffff ||
        !Number.isInteger(score) ||
        score < 0 ||
        score > W.games[id].max
      )
        return null;
      const hex = seed.toString(16).padStart(8, '0').toUpperCase();
      const s = ['W1', id + 1, hex, score].join('-');
      return s + '-' + checkDigits(s);
    }
    function parseChallenge(input) {
      if (typeof input !== 'string' || input.length > 2048) return null;
      const part = input.trim().toUpperCase().split('#WYZWANIE=');
      if (part.length > 2) return null;
      const code = part[part.length - 1];
      const m = /^W1-([1-9])-([0-9A-F]{8})-(\d{1,4})-(\d{2})$/.exec(code);
      if (!m) return null;
      const id = Number(m[1]) - 1,
        seed = parseInt(m[2], 16),
        score = Number(m[3]);
      if (encodeChallenge(id, seed, score) !== code) return null;
      return { id, seed, score, code };
    }
    function localLink(address, key, code) {
      if (!code) return '';
      const u = new URL(address);
      if (!['http:', 'https:'].includes(u.protocol)) return '';
      u.hash = key + '=' + code;
      u.search = '';
      u.username = '';
      u.password = '';
      return u.href;
    }
    const challengeURL = (address, code) => localLink(address, 'wyzwanie', code);
    const riffURL = (address, code) => localLink(address, 'riff', code);
  
    // 0 oznacza pauzę, pozostałe 52 znaki kodują strunę i próg.
    // Udostępniamy wyłącznie nuty, tempo i perkusję, bez preferencji właściciela.
    const alphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopq';
    function encodeRiff(riff) {
      if (!riff || !W.validRiff({ ...riff, use: false, saved: true })) return null;
      const notes = riff.notes
        .map((v) => alphabet[v])
        .join('')
        .match(/.{4}/g)
        .join('-');
      const text = 'B1-' + riff.bpm + (riff.drums ? 'P' : 'B') + '-' + notes;
      return text + '-' + checkDigits(text);
    }
    function parseRiff(input) {
      if (typeof input !== 'string' || input.length > 2048) return null;
      let code = input.trim();
      if (/^https?:\/\//i.test(code)) {
        try {
          code = new URL(code).hash;
        } catch {
          return null;
        }
      }
      if (code.startsWith('#riff=')) code = code.slice(6);
      const parts = /^B1-(\d{2,3})([PB])-((?:[0-9A-Za-q]{4}-){4})\d{2}$/.exec(code);
      if (!parts) return null;
      const r = {
        bpm: Number(parts[1]),
        drums: parts[2] === 'P',
        notes: [...parts[3].replace(/-/g, '')].map((c) => alphabet.indexOf(c)),
        use: false,
        saved: false,
      };
      return encodeRiff(r) === code ? r : null;
    }
    Object.assign(W, {
      seeded,
      roundSeed,
      encodeChallenge,
      parseChallenge,
      challengeURL,
      encodeRiff,
      parseRiff,
      riffURL,
    });
  })(globalThis.WC);
  