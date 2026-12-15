/*
 * Studio Antka. Dwa takty w 4/4, po osiem ósemek.
 * 0 to pauza, 1..52 to struna E/A/D/G i próg 0..12.
 * Odsłuch, podkład i plik WAV korzystają z tych samych próbek.
 */
(function (W) {
    'use strict';
    const names = ['E', 'A', 'D', 'G'];
    const midi = [28, 33, 38, 43];
    const sampleRate = 44100;
    const pack = (string, fret) => 1 + string * 13 + fret;
    const stringOf = (value) => Math.floor((value - 1) / 13);
    const fretOf = (value) => (value - 1) % 13;
    const frequency = (value) => 440 * 2 ** ((midi[stringOf(value)] + fretOf(value) - 69) / 12);
    const examples = [
      ['Ostatnia ławka', 112, [1, 0, 1, 4, 0, 1, 6, 0, 14, 0, 17, 14, 6, 0, 4, 0]],
      ['Południe', 92, [14, 0, 0, 17, 19, 0, 17, 14, 6, 0, 6, 4, 1, 0, 0, 4]],
      ['Nocna próba', 140, [1, 1, 13, 1, 8, 1, 6, 4, 14, 14, 26, 14, 21, 0, 19, 17]],
      ['Bujaj się', 124, [6, 0, 32, 14, 17, 0, 19, 0, 6, 0, 14, 0, 45, 19, 0, 14]],
    ];
    function riffDefault() {
      return { notes: examples[0][2].slice(), bpm: examples[0][1], drums: true, saved: false, use: false };
    }
    function validRiff(r) {
      return (
        !!r &&
        Array.isArray(r.notes) &&
        r.notes.length === 16 &&
        Array.from(r.notes).every((n) => Number.isInteger(n) && n >= 0 && n <= 52) &&
        Number.isInteger(r.bpm) &&
        r.bpm >= 60 &&
        r.bpm <= 180 &&
        ['drums', 'use', 'saved'].every((k) => typeof r[k] === 'boolean') &&
        (!r.use || r.saved) &&
        (!r.saved || r.notes.some(Boolean))
      );
    }
    function samples(r) {
      const len = (sampleRate * 30) / r.bpm,
        data = new Float32Array(Math.round(len * 16));
      let noise = 1;
      const pi2 = Math.PI * 2;
      for (let i = 0; i < 16; i++) {
        const n = r.notes[i],
          hz = n ? frequency(n) : 0;
        const start = Math.round(i * len),
          end = Math.round((i + 1) * len);
        const kick = r.drums && (i % 8 === 0 || i % 8 === 5);
        const snare = r.drums && i % 4 === 2;
        let prevNoise = 0;
        for (let j = start; j < end; j++) {
          const t = (j - start) / sampleRate;
          // Krótki atak i wyciszenie chronią przed trzaskiem na szwie pętli.
          const env = Math.min(1, t * 400, (end - j - 1) / 340);
          let sample = 0;
          noise = (Math.imul(noise, 1664525) + 1013904223) >>> 0;
          const random = noise / 2147483648 - 1;
          if (n) {
            const phase = pi2 * hz * (t + 0.0002 * (1 - Math.exp(-90 * t)));
            const pluck =
              0.56 * Math.sin(phase) +
              (0.26 * Math.sin(2 * phase) + 0.17 * Math.sin(3 * phase)) * Math.exp(-5 * t);
            sample +=
              pluck * Math.exp(-3.3 * t) + (0.1 * Math.sin(4 * phase) + 0.06 * random) * Math.exp(-72 * t);
          }
          if (r.drums) {
            sample += (random - prevNoise) * 0.07 * Math.exp(-67 * t);
            if (kick)
              sample += 0.48 * Math.sin(pi2 * (48 * t + 1.6 * (1 - Math.exp(-65 * t)))) * Math.exp(-19 * t);
            if (snare) sample += (0.25 * random + 0.17 * Math.sin(pi2 * 183 * t)) * Math.exp(-26 * t);
          }
          prevNoise = random;
          data[j] = Math.tanh(sample * 1.35) * env;
        }
      }
      return data;
    }
    function wav(r) {
      const pcm = samples(r),
        bytes = pcm.length * 2;
      const data = new ArrayBuffer(44 + bytes),
        v = new DataView(data);
      const label = (idx, s) => [...s].forEach((ch, i) => v.setUint8(idx + i, ch.charCodeAt(0)));
      const word = (idx, n) => v.setUint16(idx, n, true),
        long = (idx, n) => v.setUint32(idx, n, true);
      label(0, 'RIFF');
      long(4, 36 + bytes);
      label(8, 'WAVEfmt ');
      long(16, 16);
      word(20, 1);
      word(22, 1);
      long(24, sampleRate);
      long(28, sampleRate * 2);
      word(32, 2);
      word(34, 16);
      label(36, 'data');
      long(40, bytes);
      for (let i = 0; i < pcm.length; i++) v.setInt16(44 + 2 * i, Math.round(pcm[i] * 32767), true);
      return new Uint8Array(data);
    }
    function source(ctx, riff, output) {
      const data = samples(riff);
      const buffer = ctx.createBuffer(1, data.length, sampleRate);
      buffer.getChannelData(0).set(data);
      const player = ctx.createBufferSource();
      player.loop = true;
      player.buffer = buffer;
      player.connect(output);
      return player;
    }
    // Zapamiętujemy tylko zapisany riff. Praca w edytorze nie zmienia muzyki w grze do zatwierdzenia.
    class Studio {
      constructor(root, app) {
        this.app = app;
        this.root = root;
        this.audio = app.audio;
        this.audio.inStudio = true;
        this.audio.stopLoop();
        this.fret = 0;
        this.history = [];
        this.r = { ...app.s.riff, notes: app.s.riff.notes.slice() };
        this.head = -1;
        this.render();
        this.$('#riffIn').addEventListener('keydown', (e) => {
          if (e.key !== 'Enter' || e.isComposing || e.repeat) return;
          e.preventDefault();
          this.act('import');
        });
        root.addEventListener('click', (e) => {
          const el = e.target.closest('button');
          if (!el || el.disabled) return;
          if (el.dataset.step !== undefined) this.edit(+el.dataset.step, +el.dataset.string);
          if (el.dataset.mix) this.act(el.dataset.mix);
        });
        root.addEventListener('input', (e) => {
          const el = e.target;
          if (el.id === 'frets') {
            this.fret = +el.value;
            this.update();
          }
          if (el.id === 'tempo') {
            this.stopPreview();
            this.r.bpm = +el.value;
            this.update();
          }
          if (el.id === 'drums') {
            this.remember();
            this.r.drums = el.checked;
            this.update();
          }
          if (el.id === 'bgMusic') {
            this.r.use = el.checked;
            this.update();
          }
        });
        this.update();
        if (app.incomingRiff) {
          this.receive(app.incomingRiff);
          app.incomingRiff = null;
        }
      }
      $(q) {
        return this.root.querySelector(q);
      }
      render() {
        const bars = [0, 1]
          .map((bar) => {
            const cells = [3, 2, 1, 0].map((string) => {
              return (
                '<b>' +
                names[string] +
                '</b>' +
                Array.from({ length: 8 }, (_, n) => {
                  const step = bar * 8 + n;
                  return '<button class="beat" data-step="' + step + '" data-string="' + string + '"></button>';
                }).join('')
              );
            });
            return (
              '<div class="fret-table" role="group" aria-label="Takt ' +
              (bar + 1) +
              '">' +
              '<small>' +
              (bar + 1) +
              '</small>' +
              Array.from(
                { length: 8 },
                (_, i) => '<small>' + ['1', 'i', '2', 'i', '3', 'i', '4', 'i'][i] + '</small>'
              ).join('') +
              cells.join('') +
              '</div>'
            );
          })
          .join('');
        this.root.innerHTML =
          '<div class="bass-heading">' +
          W.img('objects', 23, 'Antek na basie') +
          '<div><b id="bassHeading">Ułóż własny riff</b><p>Wybierz próg i kliknij strunę w danej kolumnie. Drugi klik w tę samą nutę wstawia pauzę.</p></div></div>' +
          '<div class="row spread bass-top"><label>Próg <select id="frets">' +
          Array.from({ length: 13 }, (_, i) => '<option value="' + i + '">' + i + '</option>').join('') +
          '</select></label>' +
          '<label id="tempoLine"><span id="tempoText"></span> <input type="range" min="60" max="180" id="tempo"></label></div>' +
          '<div class="bass-bars">' +
          bars +
          '</div>' +
          '<div class="row spread tools-row"><button data-mix="clear" class="subtle">Wyczyść</button><button class="subtle" data-mix="undo">Cofnij</button>' +
          '<label><input id="drums" type="checkbox"> Perkusja</label></div>' +
          '<div class="btns"><button class="primary" data-mix="listen">Odtwórz</button>' +
          '<button class="secondary" data-mix="wav">' +
          W.icon('save') +
          ' Pobierz WAV</button></div>' +
          '<div class="row tracks"><span>Gotowce</span>' +
          examples.map(([name], i) => '<button data-mix="p' + i + '">' + name + '</button>').join('') +
          '</div>' +
          '<div class="row spread set-track"><label><input id="bgMusic" type="checkbox"> Graj w tle po zapisaniu</label>' +
          '<button class="primary" data-mix="save">Zapisz riff</button></div>' +
          '<small class="centered" id="studioInfo" role="status"></small>' +
          '<details class="riff-exchange"><summary>Wymień riff z ekipą</summary><div class="stack">' +
          '<label class="rename">Twój riff<input id="riffOut" readonly></label>' +
          '<div class="btns"><button class="secondary" data-mix="code">' +
          W.icon('copy') +
          ' Kopiuj kod</button>' +
          (['http:', 'https:'].includes(location.protocol)
            ? '<button class="secondary" data-mix="link">' + W.icon('copy') + ' Kopiuj link</button>'
            : '') +
          '</div><small>Udostępniasz tylko nuty, tempo i perkusję. Wielkość liter ma znaczenie.</small>' +
          '<label class="rename">Riff od znajomego<input id="riffIn" type="text" spellcheck="false" maxlength="2048" placeholder="Kod B1-… lub link" autocapitalize="off" autocomplete="off"></label>' +
          '<button class="primary" data-mix="import">Wczytaj do edytora</button>' +
          '<small>Twój zapis zmieni się dopiero po wybraniu „Zapisz riff”.</small></div></details>';
        this.beats = [...this.root.querySelectorAll('.beat')];
        this.columns = Array.from({ length: 16 }, (_, i) => this.beats.filter((b) => +b.dataset.step === i));
        this.beats.forEach((b) => (b.tabIndex = -1));
        this.beats[0].tabIndex = 0;
        this.root.addEventListener('focusin', (e) => {
          if (e.target.classList.contains('beat')) {
            this.beats.forEach((b) => (b.tabIndex = b === e.target ? 0 : -1));
          }
        });
      }
      update() {
        for (const b of this.beats) {
          const index = +b.dataset.step,
            string = +b.dataset.string,
            n = this.r.notes[index];
          const active = !!n && stringOf(n) === string;
          b.textContent = active ? fretOf(n) : '';
          b.setAttribute('aria-pressed', String(active));
          b.setAttribute(
            'aria-label',
            'Krok ' +
              (index + 1) +
              ', struna ' +
              names[string] +
              (active ? ', próg ' + fretOf(n) : ', wstaw próg ' + this.fret)
          );
        }
        this.$('#tempoText').textContent = this.r.bpm + ' BPM';
        this.$('#tempo').value = this.r.bpm;
        this.$('#frets').value = this.fret;
        this.$('#drums').checked = this.r.drums;
        this.$('#bgMusic').checked = this.r.use;
        this.$('[data-mix="undo"]').disabled = !this.history.length;
        const empty = !this.r.notes.some(Boolean);
        this.$('#riffOut').value = W.encodeRiff(this.r) || '';
        this.root
          .querySelectorAll('[data-mix="link"], [data-mix="code"]')
          .forEach((btn) => (btn.disabled = empty));
        for (const n of ['listen', 'wav', 'save', 'clear']) this.$('[data-mix="' + n + '"]').disabled = empty;
        const old = this.app.s.riff;
        const same =
          old.saved &&
          this.r.bpm === old.bpm &&
          this.r.use === old.use &&
          this.r.drums === old.drums &&
          this.r.notes.every((v, i) => v === old.notes[i]);
        this.$('#studioInfo').textContent = empty
          ? 'Zaznacz choć jedną nutę.'
          : same
            ? 'Zapisano w grze.'
            : 'Zapisz zmiany przed wyjściem ze studia.';
      }
      remember() {
        this.stopPreview();
        this.$('#bassHeading').textContent = 'Ułóż własny riff';
        this.history.push({ ...this.r, notes: this.r.notes.slice() });
        if (this.history.length > 48) this.history.shift();
      }
      receive(r) {
        this.remember();
        this.r = { ...r, notes: r.notes.slice(), use: this.r.use };
        this.$('#bassHeading').textContent = 'Riff od ekipy';
        this.$('#riffIn').value = '';
        this.$('.riff-exchange').open = false;
        this.update();
        this.root.closest('#page').scrollTop = 0;
        this.$('[data-mix="listen"]').focus({ preventScroll: true });
        this.app.message('Riff w edytorze. Odsłuchaj go lub wybierz „Cofnij”.', 3200);
      }
      edit(step, string) {
        this.remember();
        const n = pack(string, this.fret);
        const on = n !== this.r.notes[step];
        this.r.notes[step] = on ? n : 0;
        if (on && this.app.s.settings.sound) {
          this.audio.start();
          const ctx = this.audio.ctx;
          if (ctx) {
            const hz = frequency(n);
            this.audio.tone(hz, ctx.currentTime, 0.25, 0.38);
            this.audio.tone(hz * 2, ctx.currentTime, 0.16, 0.17);
            this.audio.tone(hz * 3, ctx.currentTime, 0.1, 0.07);
          }
        }
        this.update();
      }
      highlight(i) {
        if (this.head === i) return;
        this.columns[this.head]?.forEach((el) => el.classList.remove('playhead'));
        this.head = i;
        this.columns[i]?.forEach((el) => el.classList.add('playhead'));
      }
      preview() {
        const level = this.app.s.settings.volume;
        if (!level) {
          this.app.message('Podnieś głośność w ustawieniach gry.');
          return;
        }
        this.audio.start(true);
        const ctx = this.audio.ctx;
        if (!ctx) {
          this.app.message('Brak odtwarzania dźwięku. Możesz pobrać WAV.');
          return;
        }
        this.output = ctx.createGain();
        this.output.gain.value = (level / 100) * 0.65;
        this.output.connect(ctx.destination);
        this.player = source(ctx, this.r, this.output);
        const start = ctx.currentTime;
        const length = this.player.buffer.duration;
        this.player.start(start);
        this.$('[data-mix="listen"]').textContent = 'Zatrzymaj';
        const loop = () => {
          if (!this.player) return;
          this.highlight(Math.floor(((ctx.currentTime - start) / length) * 16) % 16);
          this.frame = requestAnimationFrame(loop);
        };
        loop();
      }
      stopPreview() {
        if (!this.player) return;
        cancelAnimationFrame(this.frame);
        this.player.stop();
        this.player.disconnect();
        this.player = null;
        this.output.disconnect();
        this.output = null;
        this.highlight(-1);
        this.$('[data-mix="listen"]').textContent = 'Odtwórz';
      }
      act(name) {
        if (name === 'link' || name === 'code') {
          const code = W.encodeRiff(this.r);
          if (!code) return;
          const output = this.$('#riffOut');
          output.value = name === 'link' ? W.riffURL(location.href, code) : code;
          this.app.copyText(output, name === 'link');
          return;
        }
        if (name === 'import') {
          const field = this.$('#riffIn');
          const riff = W.parseRiff(field.value);
          if (riff) this.receive(riff);
          else {
            field.focus();
            field.select();
            this.app.message('Nie udało się odczytać riffu. Sprawdź kod i wielkość liter.', 3800);
          }
          return;
        }
        if (name === 'listen') {
          if (this.player) this.stopPreview();
          else this.preview();
          return;
        }
        if (name === 'undo' && this.history.length) {
          this.stopPreview();
          this.r = this.history.pop();
        }
        if (name === 'clear') {
          this.remember();
          this.r.notes.fill(0);
        }
        if (/^p[0-3]$/.test(name)) {
          this.remember();
          const [, bpm, notes] = examples[+name[1]];
          this.r.bpm = bpm;
          this.r.notes = notes.slice();
        }
        if (name === 'save') {
          this.stopPreview();
          const next = { ...this.r, saved: true, notes: this.r.notes.slice() };
          if (!validRiff(next)) return;
          this.app.game.step(Date.now());
          this.app.s.riff = next;
          if (next.use) this.app.s.settings.music = true;
          this.audio.start();
          this.app.game.finish();
          this.app.finish();
          this.app.message(next.use ? 'Riff włączy się po wyjściu ze studia.' : 'Riff Antka zapisany w grze.');
        }
        if (name === 'wav') {
          const url = URL.createObjectURL(new Blob([wav(this.r)], { type: 'audio/wav' }));
          const a = document.createElement('a');
          a.href = url;
          a.download = 'Antek-bas-' + this.r.bpm + 'bpm.wav';
          document.body.append(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 20000);
        }
        this.update();
      }
      key(e) {
        if (!e.target?.classList?.contains('beat')) return;
        const move = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
        if (move) {
          e.preventDefault();
          const step = W.clamp(+e.target.dataset.step + move[0], 0, 15);
          const string = W.clamp(+e.target.dataset.string + move[1], 0, 3);
          this.columns[step].find((b) => +b.dataset.string === string).focus();
        }
      }
      visibility() {
        if (document.hidden) this.stopPreview();
      }
      stop() {
        this.stopPreview();
        this.audio.inStudio = false;
        this.audio.music();
      }
    }
    Object.assign(W, {
      riffDefault,
      validRiff,
      Studio,
      bass: { examples, pack, stringOf, fretOf, frequency, sampleRate, samples, wav, source },
    });
  })(globalThis.WC);
  