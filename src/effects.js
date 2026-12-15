(function (W) {
    'use strict';
    const soundsets = {
      buy: [523, 659, 784],
      claim: [523, 784, 1047],
      chad: [392, 494, 587, 784, 988, 1175],
      trip: [392, 523, 659, 523],
      combo: [659, 988, 1319],
      bell: [1047, 1568, 1319],
      click: [349],
      crit: [784, 1047],
      fail: [220, 165],
      match: [587, 880],
      level: [523, 659, 784, 1047],
      star: [659, 784, 988, 1175, 1568],
      move: [330],
      nav: [494],
    };
    const tracks = [
      [
        64, 67, 71, 0, 74, 71, 69, 67, 62, 0, 66, 69, 71, 0, 67, 0, 60, 64, 67, 71, 69, 67, 64, 0, 59, 62, 66,
        0, 71, 69, 67, 66,
      ],
      [
        62, 0, 69, 72, 74, 72, 69, 65, 58, 65, 67, 0, 69, 0, 65, 62, 60, 67, 72, 0, 74, 0, 72, 67, 57, 64, 69,
        67, 64, 0, 61, 64,
      ],
      [
        67, 74, 79, 0, 76, 0, 74, 71, 62, 69, 74, 78, 79, 0, 74, 0, 64, 71, 76, 79, 83, 79, 76, 71, 60, 67, 72,
        76, 79, 76, 74, 72,
      ],
    ];
    // Dźwięki są wytwarzane lokalnie, bez odtwarzacza lub zewnętrznych sampli.
    class AudioFX {
      constructor(state) {
        this.state = state;
        this.next = 0;
        this.note = 0;
        this.lastFX = 0;
      }
      start(explicit = false) {
        const o = this.state().settings;
        if ((!o.sound && !o.music && !explicit) || !o.volume) return;
        try {
          const Audio = window.AudioContext || window.webkitAudioContext;
          if (!Audio) return;
          if (!this.ctx) {
            this.ctx = new Audio();
            this.master = this.ctx.createGain();
            this.master.connect(this.ctx.destination);
          }
          if (this.ctx.state === 'suspended' && !document.hidden) this.ctx.resume().catch(() => {});
          this.sync();
        } catch {
          this.ctx = null;
        }
      }
      sync() {
        if (!this.ctx) return;
        const o = this.state().settings;
        const volume = (o.music || o.sound) && !document.hidden ? o.volume / 100 : 0;
        if (this.volume !== volume) {
          this.master.gain.setTargetAtTime(volume, this.ctx.currentTime, 0.01);
          this.volume = volume;
        }
      }
      tone(hz, when, length, volume, type = 'triangle') {
        const c = this.ctx,
          osc = c.createOscillator(),
          gain = c.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(hz, when);
        osc.connect(gain);
        gain.connect(this.master);
        gain.gain.setValueAtTime(0.0001, when);
        gain.gain.linearRampToValueAtTime(volume, when + 0.006);
        gain.gain.exponentialRampToValueAtTime(0.0001, when + length);
        osc.start(when);
        osc.stop(when + length + 0.01);
      }
      fx(id, offset = 0) {
        const o = this.state().settings;
        if (!o.sound || !o.volume || document.hidden) return;
        if (!this.ctx || this.ctx.state === 'suspended') this.start();
        if (!this.ctx) return;
        const t = this.ctx.currentTime;
        if (id === 'click' && this.lastFX && t - this.lastFX < 0.028) return;
        this.lastFX = t;
        if (id === 'bass') {
          [41.203, 82.407, 55, 73.416, 97.999, 82.407].forEach((hz, i) => {
            const at = t + i * 0.105;
            this.tone(hz, at, 0.21, 0.33);
            this.tone(hz * 2, at, 0.16, 0.17);
            this.tone(hz * 3, at, 0.095, 0.075);
          });
          return;
        }
        const click = id === 'click' || id === 'move';
        soundsets[id]?.forEach((n, i) =>
          this.tone(n * 2 ** (offset / 12), t + 0.065 * i, click ? 0.085 : 0.19, click ? 0.105 : 0.16)
        );
      }
      stopLoop() {
        if (this.loop) {
          this.loop.stop();
          this.loop.disconnect();
          this.loop = null;
          this.loopGain.disconnect();
          this.loopGain = null;
          this.loopTrack = null;
        }
      }
      music() {
        const s = this.state(),
          o = s.settings;
        if (
          !this.ctx ||
          this.ctx.state !== 'running' ||
          document.hidden ||
          this.inStudio ||
          !o.music ||
          !o.volume
        ) {
          this.stopLoop();
          return;
        }
        if (s.riff.use) {
          if (this.loopTrack !== s.riff) {
            this.stopLoop();
            this.loopGain = this.ctx.createGain();
            this.loopGain.gain.value = 0.29;
            this.loopGain.connect(this.master);
            this.loop = W.bass.source(this.ctx, s.riff, this.loopGain);
            this.loop.start();
            this.loopTrack = s.riff;
          }
          return;
        }
        this.stopLoop();
        const t = this.ctx.currentTime;
        if (this.next < t - 0.1) this.next = t;
        // Wypełnienie krótkiego bufora dźwięku niezależnie od klatek animacji.
        while (this.next < t + 0.25) {
          const index = Math.min(2, Math.floor(s.l[0] / 6));
          const track = tracks[index];
          const pos = this.note % 32,
            part = Math.floor(this.note / 32) % 4;
          const phrase = pos & ~7,
            beat = pos % 8;
          const pattern = [
            [0, 1, 2, 3, 4, 5, 6, 7],
            [0, 2, 3, 4, 0, 1, 6, 2],
            [4, 3, 2, 1, 0, 2, 1, 4],
            [0, 1, 4, 2, 5, 2, 1, 0],
          ][part];
          const n = track[phrase + pattern[beat]];
          const freq = (k) => 440 * 2 ** ((k - 69) / 12);
          if (n && !(part === 2 && beat % 2)) this.tone(freq(n), this.next, 0.24, 0.025, 'square');
          if ((part === 1 || part === 3) && beat % 2 && n)
            this.tone(freq(n + 12), this.next + 0.033, 0.18, 0.036);
          if (beat % 4 === 0) {
            const bass = track[phrase] - 24 + (beat === 4 && part % 2 ? 7 : 0);
            this.tone(freq(bass), this.next, 0.65, 0.108);
          }
          if (part > 0 && beat % 2 === 0) this.tone(beat % 4 ? 140 : 70, this.next, 0.092, 0.057);
          this.next += [0.175, 0.145, 0.16][index];
          this.note++;
        }
      }
    }
  
    // Jedna warstwa dla wszystkich efektów. Po wygaśnięciu cząstek nie ma pętli RAF.
    class Sparks {
      constructor(canvas, allowed) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.particles = [];
        this.count = 0;
        this.allowed = allowed;
        this.frame = (t) => this.draw(t);
        this.colors = ['#ffda45', '#fff8d2', '#ff8a37', '#79fdcf', '#c69bff'];
      }
      ensure() {
        if (!this.ctx) return false;
        const rect = this.canvas.getBoundingClientRect();
        const d = Math.min(window.devicePixelRatio || 1, 2);
        this.w = rect.width;
        this.h = rect.height;
        if (
          this.canvas.width !== Math.round(rect.width * d) ||
          this.canvas.height !== Math.round(rect.height * d)
        ) {
          this.canvas.width = Math.round(rect.width * d);
          this.canvas.height = Math.round(rect.height * d);
          this.ctx.setTransform(d, 0, 0, d, 0, 0);
        }
        this.rect = rect;
        return true;
      }
      pop(event, text, crit = false, festive = false, amount = 0, copied = false) {
        if (!this.ensure()) return;
        const on = this.allowed();
        const mouse = event?.detail > 0 && event.clientX >= this.rect.left;
        const x = mouse ? event.clientX - this.rect.left : this.w * 0.5,
          y = mouse ? event.clientY - this.rect.top : this.h * 0.45;
        const t = performance.now();
        if (!on) this.particles = [];
        const prev = this.recent;
        if (
          on &&
          amount &&
          prev &&
          prev.crit === crit &&
          prev.copied === copied &&
          t - prev.t < 90 &&
          Math.abs(prev.x - x) < 85 &&
          Math.abs(prev.y - y) < 100
        ) {
          prev.amount += amount;
          prev.t = t;
          prev.text = (copied ? (crit ? '×6 ' : '×2 ') : crit ? '×3 ' : '') + '+' + W.fmt(prev.amount, true);
          text = '';
        }
        const power = festive ? 65 : crit ? 13 : 5;
        if (on)
          for (let i = 0; i < power; i++) {
            const a = Math.random() * Math.PI * 2;
            const v = festive ? 100 + Math.random() * 390 : 55 + Math.random() * 145;
            this.particles.push({
              t,
              x,
              y,
              vx: Math.cos(a) * v,
              vy: Math.sin(a) * v - (festive ? 170 : 55),
              color: this.colors[i % this.colors.length],
              size: 3 + (i % 4),
              life: festive ? 1150 : 520,
            });
          }
        if (text) {
          const len = Math.min(this.w / 2, text.length * 10 + 12);
          const wobble = on ? [-36, 28, -10, 47, -50, 4][this.count++ % 6] : 0;
          const label = {
            t,
            text,
            crit,
            copied,
            amount,
            x: W.clamp(x + wobble, len, this.w - len),
            y: W.clamp(y - 5 - Math.abs(wobble) * 0.35, 85, this.h - 15),
            life: on ? 680 : 300,
            vx: on ? Math.random() * 68 - 34 : 0,
            vy: on ? -130 : 0,
            color: crit ? '#ff9ef4' : copied ? '#76faff' : '#ffdf54',
          };
          this.particles.push(label);
          this.recent = label;
        }
        if (this.particles.length > 150) this.particles.splice(0, this.particles.length - 150);
        if (!this.request && this.particles.length) this.request = requestAnimationFrame(this.frame);
      }
      draw(t) {
        const c = this.ctx;
        this.request = 0;
        c.clearRect(0, 0, this.w, this.h);
        const particles = this.particles;
        let j = 0;
        for (const p of particles) {
          const dt = Math.max(0, t - p.t);
          if (dt >= p.life) continue;
          particles[j++] = p;
          const f = dt / 1000;
          const x = Math.round(p.x + p.vx * f),
            y = Math.round(p.y + p.vy * f);
          c.globalAlpha = W.clamp((1 - dt / p.life) * 3, 0, 1);
          c.fillStyle = p.color;
          if (p.text) {
            c.textAlign = 'center';
            c.font = '400 ' + (p.text.length > 9 ? 21 : 28) + 'px Bungee, sans-serif';
            c.lineJoin = 'round';
            c.lineWidth = 6;
            c.strokeStyle = '#211033';
            c.strokeText(p.text, x, y);
            c.fillText(p.text, x, y);
          } else {
            const pos = Math.round(y + 380 * f * f);
            c.fillRect(x, pos, p.size, p.size);
            if (p.size === 6) c.fillRect(x + 2, pos - 3, 2, 12);
          }
        }
        particles.length = j;
        if (j) this.request = requestAnimationFrame(this.frame);
      }
    }
    Object.assign(W, { Sparks, AudioFX });
  })(globalThis.WC);
  