(function (W) {
    'use strict';
    class Match {
      constructor(solo = false, rng = Math.random) {
        this.solo = solo;
        this.rng = rng;
        this.scores = [0, 0];
        this.phase = 'ready';
        this.record = 0;
        this.fighters = [0, 2];
        this.clear();
      }
      clear() {
        this.ready = [false, this.solo];
        this.phase = 'ready';
        this.falseStart = false;
        this.last = 0;
        this.winner = -1;
      }
      swap(side) {
        if (
          this.phase !== 'ready' ||
          this.scores.some(Boolean) ||
          this.ready[0] ||
          (!this.solo && this.ready[1])
        )
          return;
        do {
          this.fighters[side] = W.crew[(W.crew.indexOf(this.fighters[side]) + 1) % W.crew.length];
        } while (this.fighters[side] === this.fighters[1 - side]);
      }
      press(side, t) {
        if (this.solo && side === 1) return;
        if (this.phase === 'ready') {
          this.ready[side] = true;
          if (this.ready.every(Boolean)) {
            this.phase = 'wait';
            this.signal = t + 1100 + this.rng() * 2300;
          }
        } else if (this.phase === 'wait') {
          this.falseStart = true;
          this.point(1 - side, 0);
        } else if (this.phase === 'go') {
          if (this.solo && t >= this.botAt) this.advance(t);
          else this.point(side, Math.max(1, Math.round(t - this.shown)));
        }
      }
      advance(t) {
        if (this.phase === 'wait' && t >= this.signal) {
          this.phase = 'go';
          this.shown = t;
          if (this.solo) this.botAt = t + (this.fighters[1] === 1 ? 260 : 305) + Math.floor(this.rng() * 205);
        } else if (this.phase === 'go' && this.solo && t >= this.botAt) {
          this.point(1, this.botAt - this.shown);
        }
      }
      point(side, ms) {
        this.winner = side;
        this.last = ms;
        if (ms && (!this.solo || side === 0)) this.record = this.record ? Math.min(this.record, ms) : ms;
        this.scores[side]++;
        this.phase = this.scores[side] >= 3 ? 'end' : 'point';
      }
    }
  
    class Duel {
      constructor(el, solo, s, sound, finish) {
        this.el = el;
        this.s = s;
        this.sound = sound;
        this.finish = finish;
        this.m = new Match(solo);
        this.held = new Set();
        this.onFrame = () => {
          if (!this.running) return;
          const old = this.m.phase;
          this.m.advance(performance.now());
          if (this.m.phase !== old) this.draw();
          if (this.m.phase === 'wait' || this.m.phase === 'go')
            this.frame = requestAnimationFrame(this.onFrame);
        };
        this.running = true;
        this.action = (side) => {
          if (!this.running || document.hidden) return;
          const m = this.m,
            old = m.phase;
          m.press(side, performance.now());
          if (m.phase === 'wait' && old !== 'wait') this.frame = requestAnimationFrame(this.onFrame);
          if (m.phase !== old || old === 'ready') this.draw();
        };
        const side = (e) => e.target.closest('[data-side]')?.dataset.side;
        el.onpointerdown = (e) => {
          if (e.button === 0 && side(e) !== undefined) {
            e.preventDefault();
            this.action(+side(e));
          }
        };
        el.onclick = (e) => {
          const target = e.target.closest('button');
          if (!target) return;
          if (e.detail === 0 && side(e) !== undefined) this.action(+side(e));
          if (target.dataset.swap !== undefined) {
            this.m.swap(+target.dataset.swap);
            this.draw();
          }
          if (target.dataset.next !== undefined) {
            this.m.clear();
            this.draw();
          }
        };
        this.keyup = (e) => this.held.delete(e.code);
        window.addEventListener('keyup', this.keyup);
        this.draw();
      }
      key(e) {
        if (e.code !== 'KeyA' && e.code !== 'KeyL') return;
        e.preventDefault();
        if (e.repeat || this.held.has(e.code)) return;
        this.held.add(e.code);
        this.action(e.code === 'KeyA' ? 0 : 1);
      }
      visibility() {
        if (document.hidden && ['wait', 'go', 'ready'].includes(this.m.phase)) {
          cancelAnimationFrame(this.frame);
          this.held.clear();
          this.m.clear();
          this.draw();
        }
      }
      stop() {
        this.running = false;
        window.removeEventListener('keyup', this.keyup);
        this.el.onpointerdown = null;
        this.el.onclick = null;
        cancelAnimationFrame(this.frame);
      }
      draw() {
        const m = this.m,
          p = m.phase;
        const complete = p === 'end' || p === 'point',
          ready = p === 'ready',
          go = p === 'go';
        const title = m.fighters.map((i) => W.items[i].name);
        let label = ready ? 'Zgłoś gotowość' : go ? 'TERAZ!' : 'Czekaj…';
        let sub = ready
          ? m.solo
            ? 'Twój przycisk po lewej.'
            : 'Każdy gracz naciska swój przycisk.'
          : 'Pierwszy do 3 punktów';
        if (go) this.sound('bell');
        if (complete) {
          cancelAnimationFrame(this.frame);
          this.sound(m.falseStart ? 'fail' : p === 'end' ? 'star' : 'match');
          label = (p === 'end' ? 'Wygrywa ' : 'Punkt • ') + title[m.winner];
          sub = m.falseStart ? 'Falstart! Za wcześnie.' : 'Czas reakcji: ' + m.last + ' ms';
          if (p === 'end') this.award = this.finish(m);
        }
        const players = title
          .map((name, i) => {
            const id = m.fighters[i],
              src = W.img('objects', W.avatar(id, this.s.l[id], this.s.ks.mode), '');
            const swap = ready && !m.scores.some(Boolean) && !m.ready[0] && (m.solo || !m.ready[1]);
            const human = !m.solo || !i;
            const score =
              '<div class="pips">' +
              [0, 1, 2].map((n) => (n < m.scores[i] ? W.icon('star') : '<i></i>')).join('') +
              '</div>';
            return (
              '<div class="duelist">' +
              (swap
                ? '<button data-swap="' +
                  i +
                  '" title="Zmień postać" aria-label="Zmień postać • ' +
                  name +
                  '">' +
                  src +
                  W.icon('right') +
                  '</button>'
                : src) +
              '<b>' +
              name +
              '</b>' +
              score +
              '<button class="slap" data-side="' +
              i +
              '" ' +
              (!human || complete ? 'disabled' : '') +
              '><small>' +
              (human ? (i ? 'Klawisz L' : 'Klawisz A') : 'Komputer') +
              '</small>' +
              (complete ? m.scores[i] : ready ? (m.ready[i] ? 'Gotów' : 'Gotowy?') : go ? 'KLIK!' : 'Czekaj') +
              '</button></div>'
            );
          })
          .join('');
        this.el.className = 'duel ' + p;
        this.el.innerHTML =
          '<div class="duel-status" role="status"><h3>' +
          label +
          '</h3><span>' +
          sub +
          '</span></div><div class="duelists">' +
          players +
          '</div>' +
          (p === 'point' ? '<button class="primary" data-next="1">Następna runda</button>' : '') +
          (p === 'end'
            ? '<div class="centered">' +
              (m.record ? 'Najszybszy gracz: ' + m.record + ' ms' : '') +
              (this.award ? ' · +' + W.fmt(this.award) + ' monet' : '') +
              '</div><button class="primary" data-action="duel" data-id="' +
              Number(m.solo) +
              '">Rewanż</button>'
            : '');
      }
    }
    Object.assign(W, { Match, Duel });
  })(globalThis.WC);
  