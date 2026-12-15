(function (W) {
    'use strict';
    function shuffle(items, rng = Math.random) {
      const copy = items.slice();
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor((i + 1) * rng());
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    }
    // Każdy ruch jest swoją odwrotnością. Plansza startowa powstaje z pięciu ruchów.
    const masks = Array.from({ length: 16 }, (_, i) => {
      let m = 1 << i;
      if (i >= 4) m |= 1 << (i - 4);
      if (i < 12) m |= 1 << (i + 4);
      if (i % 4) m |= 1 << (i - 1);
      if (i % 4 !== 3) m |= 1 << (i + 1);
      return m;
    });
    function puzzle(rng = Math.random) {
      const plan = shuffle(
        masks.map((_, i) => i),
        rng
      ).slice(0, 5);
      return {
        board: plan.reduce((o, i) => o ^ masks[i], 65535),
        moves: plan.reduce((o, i) => o ^ (1 << i), 0),
      };
    }
    function drops(rng = Math.random) {
      return shuffle([...Array(14).fill('coin'), ...Array(6).fill('star'), ...Array(4).fill('clock')], rng).map(
        (icon) => ({
          icon,
          lane: Math.floor(rng() * 3),
          points: icon === 'coin' ? 20 : icon === 'star' ? 50 : -30,
        })
      );
    }
    // Pięć niezależnych sekwencji. Oba nastroje występują w każdym pokazie.
    function trainPattern(rng = Math.random) {
      return Array.from({ length: 5 }, (_, i) => {
        const start = Math.floor(rng() * 2);
        return shuffle(
          Array.from({ length: i + 3 }, (_, j) => (j + start) % 2),
          rng
        );
      });
    }
    // Warianty przykładów JS są danymi. Gra nie wykonuje kodu z pytania ani danych gracza.
    function codeQuiz(rng = Math.random) {
      const int = (from, to) => from + Math.floor(rng() * (to - from + 1));
      const pick = (a) => a[int(0, a.length - 1)];
      const build = (topic, source, right, wrong1, wrong2, explanation) => {
        const choices = shuffle([right, wrong1, wrong2].map(String), rng);
        return { topic, source, choices, correct: choices.indexOf(String(right)), explanation };
      };
      const a = int(2, 7),
        b = int(2, 6),
        c = int(2, 4);
      const order = pick([true, false]);
      const q1 = order
        ? build(
            'Mnożenie',
            'const klik = ' + a + ';\nconsole.log(klik + ' + b + ' * ' + c + ');',
            a + b * c,
            (a + b) * c,
            a + b * c + 1,
            'Najpierw pomnóż ' + b + ' przez ' + c + ', potem dodaj ' + a + '.'
          )
        : build(
            'Nawiasy',
            'const klik = ' + a + ';\nconsole.log((klik + ' + b + ') * ' + c + ');',
            (a + b) * c,
            a + b * c,
            a + b * c + 1,
            'Nawias ma pierwszeństwo. Wynik dodawania to ' + (a + b) + '. Pomnóż go przez ' + c + '.'
          );
      const words = shuffle(['Bas', 'Gen', 'Kod', 'ZST', 'Bus', 'Pet', 'WF', 'Kot'], rng).slice(0, 3);
      const ix = int(0, 2);
      const q2 = build(
        'Tablice',
        'const x = [' + words.map((w) => '"' + w + '"').join(', ') + '];\nconsole.log(x[' + ix + ']);',
        words[ix],
        words[(ix + 1) % 3],
        words[(ix + 2) % 3],
        'Pozycje w tablicy liczymy od zera. Indeks ' +
          ix +
          ' to ' +
          ['pierwszy', 'drugi', 'trzeci'][ix] +
          ' element.'
      );
      const n = int(2, 8),
        m = int(3, 9);
      const text = pick([true, false]);
      const q3 = text
        ? build(
            'Sklejanie tekstu',
            'const bas = "' + n + '";\nconsole.log(bas + ' + m + ');',
            String(n) + m,
            n + m,
            n * m,
            'W cudzysłowie jest tekst. Znak + dokleja do niego cyfrę ' + m + '.'
          )
        : build(
            'Konwersja',
            'const bas = "' + n + '";\nconsole.log(Number(bas) + ' + m + ');',
            n + m,
            String(n) + m,
            n * m,
            'Number zamienia tekst na liczbę. Teraz + dodaje dwie liczby.'
          );
      const x = int(7, 15),
        y = int(2, 5);
      const aura = pick([0, 5, 39, 66, 67, 68, 99]);
      const q4 = pick([true, false])
        ? build(
            'Reszta z dzielenia',
            'const kopie = ' + x + ';\nconsole.log(kopie % ' + y + ');',
            x % y,
            x,
            x + y,
            'Znak % oddaje resztę z dzielenia. ' +
              x +
              ' to ' +
              Math.floor(x / y) +
              ' × ' +
              y +
              ' plus ' +
              (x % y) +
              '.'
          )
        : build(
            'Warunek',
            'const aura = ' + aura + ';\nconst bonus = aura >= 67 ? 3 : 1;\nconsole.log(bonus);',
            aura >= 67 ? 3 : 1,
            aura >= 67 ? 1 : 3,
            67,
            'Dla aury od 67 włącznie wyrażenie zwraca 3. Poniżej tego progu zwraca 1.'
          );
      const repeats = int(2, 6),
        step = int(2, 5),
        start = int(0, 4);
      const q5 = build(
        'Pętla',
        'let suma = ' +
          start +
          ';\nfor (let i=0; i<' +
          repeats +
          '; i++) {\n  suma += ' +
          step +
          ';\n}\nconsole.log(suma);',
        start + step * repeats,
        start + step * (repeats - 1),
        start + step * (repeats + 1),
        'Zmienna i przyjmuje wartości od 0 do ' +
          (repeats - 1) +
          '. Do ' +
          start +
          ' dodaj ' +
          step +
          ' w każdej z ' +
          repeats +
          ' iteracji.'
      );
      const seq = shuffle([2, 3, 4, 5, 6, 7, 8], rng).slice(0, 3),
        amount = int(2, 4);
      const q6 = pick([true, false])
        ? build(
            'Funkcja',
            'const ksero = x => x * ' + amount + ';\nconsole.log(ksero(' + seq[0] + ') + 1);',
            seq[0] * amount + 1,
            (seq[0] + 1) * amount,
            seq[0] * amount,
            'Funkcja mnoży ' + seq[0] + ' przez ' + amount + '. Jedynkę dodajemy dopiero do wyniku funkcji.'
          )
        : build(
            'Metoda map',
            'const a = [' +
              seq.join(', ') +
              '];\nconst b = a.map(x => x + ' +
              amount +
              ');\nconsole.log(b[1]);',
            seq[1] + amount,
            seq[0] + amount,
            seq[2] + amount,
            'Metoda map dodaje ' +
              amount +
              ' do każdego elementu nowej tablicy. Na drugiej pozycji było ' +
              seq[1] +
              '.'
          );
      return [q1, q2, q3, q4, q5, q6];
    }
    W.codeQuiz = codeQuiz;
    // Pole jest opisane numerem 0..24. Stan trasy dodatkowo przechowuje maskę zebranych gwiazd.
    const neighbors = Array.from({ length: 25 }, (_, i) =>
      [i - 5, i + 1, i + 5, i - 1].filter(
        (n) =>
          n >= 0 &&
          n < 25 &&
          Math.abs((i % 5) - (n % 5)) + Math.abs(Math.floor(i / 5) - Math.floor(n / 5)) === 1
      )
    );
    function nightMove(map, at, got, n) {
      if (!neighbors[at].includes(n) || map.walls.includes(n)) return -1;
      if (n === map.exit && got !== map.all) return -1;
      const i = map.stars.indexOf(n);
      return i < 0 ? got : got | (1 << i);
    }
    // BFS po co najwyżej 25 × 8 stanach. Podpowiedź działa także po zboczeniu z optymalnej trasy.
    function nightPath(map, at = map.start, got = 0) {
      const queue = [{ at, got, path: [] }];
      const seen = new Set([at + 25 * got]);
      for (let i = 0; i < queue.length; i++) {
        const s = queue[i];
        if (s.at === map.exit && s.got === map.all) return s.path;
        for (const to of neighbors[s.at]) {
          const next = nightMove(map, s.at, s.got, to);
          const key = to + 25 * next;
          if (next < 0 || seen.has(key)) continue;
          seen.add(key);
          queue.push({ at: to, got: next, path: s.path.concat(to) });
        }
      }
      return null;
    }
    function nightMaps(rng = Math.random) {
      return [1, 2, 3].map((count) => {
        const start = [0, 4, 20, 24][Math.floor(rng() * 4)];
        const exit = 24 - start;
        const available = neighbors.map((_, i) => i).filter((i) => i !== start && i !== exit);
        let map, solution;
        for (let attempt = 0; attempt < 60; attempt++) {
          const cells = shuffle(available, rng);
          map = {
            start,
            exit,
            walls: cells.slice(count, 3 + count * 2),
            stars: cells.slice(0, count),
            all: (1 << count) - 1,
          };
          solution = nightPath(map);
          if (solution && solution.length >= 6 + count * 2 && solution.length <= 20) break;
        }
        if (!solution || solution.length < 6 + count * 2 || solution.length > 20) {
          // Wariant zapasowy nie zależy od generatora liczb losowych.
          map = {
            start: 20,
            exit: 4,
            walls: [6, 8, 16, 18],
            stars: [12, 0, 24].slice(0, count),
            all: (1 << count) - 1,
          };
          solution = nightPath(map);
        }
        map.min = solution.length;
        return map;
      });
    }
    const routeScore = (min, steps, hints) => Math.max(0, 300 - 25 * Math.max(0, steps - min) - 50 * hints);
    Object.assign(W, { nightMaps, nightMove, nightPath, routeScore });
    const aimPoints = (cursor, target) =>
      Math.abs(cursor - target) <= 5 ? 100 : Math.abs(cursor - target) <= 14 ? 60 : 0;
    Object.assign(W, { puzzle, masks, shuffle, drops, trainPattern, aimPoints });
    const icon = (n) => W.icon(n);
    const action = (code, label, cls = 'primary') =>
      '<button class="' + cls + '" data-arc="' + code + '">' + label + '</button>';
    class Arcade {
      constructor(el, id, sound, finish, slow = false, seed = W.roundSeed()) {
        this.rng = W.seeded(seed);
        this.el = el;
        this.id = id;
        this.sound = sound;
        this.finish = finish;
        this.slow = slow;
        this.timers = new Set();
        this.running = true;
        this.start = this.start.bind(this);
        this.el.onclick = (e) => {
          const target = e.target.closest('[data-arc]');
          if (target && !target.disabled && this.running) this.action(target.dataset.arc);
        };
        this.start();
      }
      get(sel) {
        return this.el.querySelector(sel);
      }
      all(sel) {
        return this.el.querySelectorAll(sel);
      }
      after(ms, fn) {
        const timer = setTimeout(() => {
          this.timers.delete(timer);
          if (this.running) fn();
        }, ms);
        this.timers.add(timer);
      }
      stop() {
        this.running = false;
        this.el.onclick = null;
        cancelAnimationFrame(this.frame);
        for (const timer of this.timers) clearTimeout(timer);
        this.timers.clear();
      }
      done(score) {
        if (!this.running || this.finished) return;
        this.finished = true;
        cancelAnimationFrame(this.frame);
        this.after(450, () => {
          this.stop();
          this.finish(score);
        });
      }
      start() {
        this.score = 0;
        this.round = 0;
        this.penalty = 0;
        this.el.innerHTML =
          '<div class="game-hud row spread"><span id="hud"></span><b class="gold" id="points"></b></div><div class="game-field"></div>';
        this.field = this.get('.game-field');
        if (this.id === 0) this.aim();
        if (this.id === 1) this.memory();
        if (this.id === 2) this.catch();
        if (this.id === 3) this.lights();
        if (this.id === 4) this.train();
        if (this.id === 5) this.codeRound();
        if (this.id === 6) this.walk();
      }
      hud(label) {
        this.get('#hud').textContent = label;
        this.get('#points').textContent = this.score + ' pkt';
      }
      action(code) {
        if (this.finished) return;
        if (code === 'pause') {
          this.pause(!this.paused);
          return;
        }
        if (this.paused) return;
        if (this.id === 0 && code === 'stop') this.hitAim();
        if (this.id === 1) {
          if (code === 'hide') this.hideDeck();
          else if (!this.preview) this.flip(+code);
        }
        if (this.id === 2) this.select(+code);
        if (this.id === 3) this.switchLight(code);
        if (this.id === 4) this.pickMood(code);
        if (this.id === 5) this.codeAnswer(code);
        if (this.id === 6) this.walkInput(code);
      }
      key(e) {
        if (!this.running || this.finished || this.paused) return;
        if (this.id === 6 && !e.repeat) {
          const move = {
            ArrowLeft: -1,
            ArrowRight: 1,
            ArrowDown: 5,
            ArrowUp: -5,
            KeyA: -1,
            KeyD: 1,
            KeyS: 5,
            KeyW: -5,
          }[e.code || e.key];
          if (typeof move === 'number') {
            e.preventDefault();
            this.walkInput(String(this.at + move));
          }
        }
        if (this.id === 5 && ['1', '2', '3'].includes(e.key) && !e.repeat) {
          e.preventDefault();
          this.codeAnswer(String(Number(e.key) - 1));
        }
        if (this.id === 4 && ['KeyA', 'KeyL'].includes(e.code)) {
          e.preventDefault();
          if (!e.repeat) this.pickMood(e.code === 'KeyA' ? '0' : '1');
        }
        if (this.id === 2 && ['ArrowLeft', 'ArrowRight', '1', '2', '3'].includes(e.key)) {
          e.preventDefault();
          if (!e.repeat)
            this.select(
              e.key === 'ArrowLeft'
                ? Math.max(0, this.lane - 1)
                : e.key === 'ArrowRight'
                  ? Math.min(2, this.lane + 1)
                  : Number(e.key) - 1
            );
        }
      }
      pause(value) {
        if (!this.onFrame || this.paused === value || this.finished) return;
        this.paused = value;
        this.el.classList.toggle('paused', value);
        this.get('[data-arc="pause"]').textContent = value ? 'Wznów' : 'Pauza';
        if (!value) this.animate();
        else cancelAnimationFrame(this.frame);
      }
      visibility() {
        if (document.hidden) this.pause(true);
        if (this.id !== 4 || !this.running || this.finished) return;
        // Po powrocie pokaż przerwaną sekwencję od początku, bez kary.
        if (document.hidden && this.railPhase === 'watch') {
          this.showId++;
          this.railPhase = 'hidden';
        } else if (!document.hidden && this.railPhase === 'hidden') this.showTrain();
      }
      animate() {
        let last = performance.now();
        const f = (t) => {
          if (!this.running || this.finished || this.paused) return;
          this.onFrame(Math.min(50, Math.max(0, t - last)) * (this.slow ? 0.8 : 1));
          last = t;
          if (!this.finished) this.frame = requestAnimationFrame(f);
        };
        this.frame = requestAnimationFrame(f);
      }
      walk() {
        if (!this.maps) this.maps = nightMaps(this.rng);
        this.map = this.maps[this.round];
        this.at = this.map.start;
        this.solved = false;
        this.got = this.steps = this.hints = 0;
        this.clue = -1;
        this.visited = new Set([this.at]);
        this.hud(['Rynek', 'Żeromskiego', 'Planty'][this.round] + ' · ' + (this.round + 1) + ' / 3');
        this.field.innerHTML =
          '<div class="row spread walk-info"><span id="walkSteps"></span><span id="walkStars"></span><b class="mint" id="walkValue"></b></div>' +
          '<div class="streets" role="group" aria-label="Nocna trasa Szynka. Poruszaj się strzałkami.">' +
          neighbors.map((_, i) => '<button data-arc="' + i + '" tabindex="-1"></button>').join('') +
          '</div><div class="walk-tip centered" id="walkTip" role="status"></div>' +
          action('hint', 'Pokaż krok · −50 pkt', 'secondary') +
          '<button class="primary" data-arc="next" hidden>' +
          (this.round === 2 ? 'Zobacz wynik' : 'Kolejna trasa') +
          ' ' +
          icon('right') +
          '</button>';
        this.cells = [...this.all('.streets button')];
        this.walkUI('Zbieraj gwiazdki, potem idź do autobusu.');
        this.cells[this.at].focus({ preventScroll: true });
      }
      walkUI(line) {
        const map = this.map;
        this.get('#walkSteps').textContent = 'Ruchy ' + this.steps + ' / ' + map.min;
        const n = map.stars.filter((_, i) => (1 << i) & this.got).length;
        this.get('#walkStars').innerHTML = icon('star') + n + ' / ' + map.stars.length;
        this.get('#walkTip').textContent = line;
        this.get('#walkValue').textContent = routeScore(map.min, this.steps, this.hints) + ' pkt';
        this.get('[data-arc="hint"]').disabled = this.clue >= 0;
        this.cells.forEach((b, i) => {
          const star = map.stars.indexOf(i);
          const can = nightMove(map, this.at, this.got, i) >= 0;
          let item = '',
            cls = '',
            label = 'Droga';
          if (i === this.at) {
            item = W.img('objects', 26, '');
            cls = 'here';
            label = 'Szynek';
          } else if (map.walls.includes(i)) {
            cls = 'house';
            item = icon('building');
            label = 'Budynek';
          } else if (i === map.exit) {
            cls = this.got === map.all ? 'bus open' : 'bus';
            item = icon('bus');
            label = this.got === map.all ? 'Autobus' : 'Autobus. Zbierz wszystkie gwiazdki';
          } else if (star >= 0 && !(this.got & (1 << star))) {
            cls = 'shiny';
            item = icon('star');
            label = 'Gwiazdka';
          } else if (this.visited.has(i)) {
            cls = 'passed';
            item = '<i></i>';
            label = 'Odwiedzone pole';
          }
          if (b.dataset.kind !== cls) {
            b.innerHTML = item;
            b.dataset.kind = cls;
          }
          b.className = cls + (can ? ' neighbor' : '') + (this.clue === i ? ' suggested' : '');
          b.tabIndex = i === this.at ? 0 : -1;
          b.setAttribute(
            'aria-label',
            label + ', wiersz ' + (1 + Math.floor(i / 5)) + ', kolumna ' + ((i % 5) + 1)
          );
        });
      }
      walkInput(code) {
        if (this.solved) {
          if (code === 'next') {
            this.round++;
            if (this.round === 3) this.done(this.score);
            else this.walk();
          }
          return;
        }
        if (code === 'hint') {
          if (this.clue >= 0) return;
          this.hints++;
          this.clue = nightPath(this.map, this.at, this.got)[0];
          const dir = { '-5': 'w górę', 1: 'w prawo', 5: 'w dół', '-1': 'w lewo' }[this.clue - this.at];
          this.walkUI('Skrót Szynka! Idź ' + dir + '.');
          return;
        }
        const to = Number(code);
        const next = nightMove(this.map, this.at, this.got, to);
        if (next < 0) {
          this.get('#walkTip').textContent =
            to === this.map.exit && this.got !== this.map.all
              ? 'Autobus czeka. Najpierw zbierz gwiazdki.'
              : 'Idź na sąsiednie pole w pionie lub poziomie.';
          return;
        }
        const star = next !== this.got;
        this.steps++;
        this.at = to;
        this.got = next;
        this.visited.add(to);
        this.clue = -1;
        const keyboard = this.cells.includes(document.activeElement);
        this.solved = to === this.map.exit;
        this.sound(this.solved ? 'level' : star ? 'match' : 'move');
        const value = routeScore(this.map.min, this.steps, this.hints);
        const line = this.solved
          ? 'Zdążyłeś! Za tę trasę +' + value + ' pkt.'
          : this.got === this.map.all
            ? 'Masz wszystkie gwiazdki. Czas na autobus!'
            : star
              ? 'Jest gwiazdka! Zbieraj kolejne.'
              : 'Zbieraj gwiazdki, potem idź do autobusu.';
        this.walkUI(line);
        if (!this.solved) {
          if (keyboard) this.cells[to].focus({ preventScroll: true });
          return;
        }
        this.score += value;
        this.hud('Trasa ' + (this.round + 1) + ' / 3');
        this.get('[data-arc="hint"]').hidden = true;
        const nextBtn = this.get('[data-arc="next"]');
        nextBtn.hidden = false;
        nextBtn.focus({ preventScroll: true });
      }
      codeRound() {
        if (!this.questions) this.questions = codeQuiz(this.rng);
        const q = this.questions[this.round];
        this.answered = false;
        this.misses = 0;
        this.hud('Zadanie ' + (this.round + 1) + ' / 6');
        this.field.innerHTML =
          '<div class="code-top">' +
          W.img('objects', 22, '') +
          '<div><small>Antek · ' +
          q.topic +
          '</small><strong>Co wypisze konsola?</strong></div></div>' +
          '<div class="terminal"><small>' +
          icon('code') +
          ' pracownia.js</small><pre><code></code></pre></div>' +
          '<div class="code-choices">' +
          q.choices
            .map((v, i) => action(String(i), '<small>' + (i + 1) + '</small><b>' + v + '</b>', 'choice'))
            .join('') +
          '</div>' +
          '<div class="code-hint" role="status">Kliknij odpowiedź lub naciśnij 1, 2 albo 3.</div>' +
          '<button class="primary" data-arc="next" hidden>' +
          (this.round === 5 ? 'Zobacz wynik' : 'Następne zadanie') +
          ' ' +
          icon('right') +
          '</button>';
        this.get('pre code').textContent = q.source;
        this.get('.choice').focus({ preventScroll: true });
      }
      codeAnswer(code) {
        if (this.answered) {
          if (code === 'next') {
            this.round++;
            if (this.round === this.questions.length) this.done(this.score);
            else this.codeRound();
          }
          return;
        }
        const opt = Number(code);
        const buttons = this.all('.choice');
        if (!Number.isInteger(opt) || !buttons[opt] || buttons[opt].disabled) return;
        const q = this.questions[this.round],
          good = opt === q.correct;
        const hint = this.get('.code-hint');
        this.sound(good ? 'match' : 'fail');
        if (!good) {
          buttons[opt].disabled = true;
          buttons[opt].classList.add('bad');
          this.misses++;
          if (this.misses === 1) {
            hint.textContent = 'Spróbuj jeszcze raz. Do zdobycia jest 100 pkt.';
            this.get('.choice:enabled').focus({ preventScroll: true });
            return;
          }
        }
        this.answered = true;
        const gain = 200 - this.misses * 100;
        this.score += gain;
        this.hud('Zadanie ' + (this.round + 1) + ' / 6');
        buttons.forEach((b) => (b.disabled = true));
        buttons[q.correct].classList.add('correct');
        hint.textContent =
          (good ? 'Dobrze! +' + gain + ' pkt. ' : 'Wynik to ' + q.choices[q.correct] + '. ') + q.explanation;
        const next = this.get('[data-arc="next"]');
        next.hidden = false;
        next.focus({ preventScroll: true });
      }
      aim() {
        this.field.innerHTML =
          '<div class="aim-face">' +
          icon('bell') +
          '<strong id="aimMessage" aria-live="polite">Celuj w złoty środek!</strong></div>' +
          '<div class="meter"><div class="zone"><i></i></div><span class="needle"></span></div>' +
          '<div class="dots">' +
          Array(5).fill('<b>·</b>').join('') +
          '</div>' +
          '<div class="btns">' +
          action('stop', 'Zatrzymaj') +
          action('pause', 'Pauza', 'secondary') +
          '</div>';
        this.needle = this.get('.needle');
        this.targets = shuffle([21, 37, 48, 64, 78], this.rng);
        this.newAim();
        this.get('[data-arc="stop"]').focus({ preventScroll: true });
        this.onFrame = (dt) => {
          if (this.wait) {
            this.wait -= dt;
            if (this.wait <= 0) this.newAim();
            return;
          }
          this.pos += this.dir * dt * (0.067 + this.round * 0.012);
          if (this.pos >= 100 || this.pos <= 0) {
            this.dir *= -1;
            this.pos = W.clamp(this.pos, 0, 100);
          }
          this.needle.style.left = this.pos + '%';
        };
        this.animate();
      }
      newAim() {
        this.wait = 0;
        this.dir = this.round % 2 ? -1 : 1;
        this.pos = this.dir === 1 ? 0 : 100;
        this.get('.zone').style.left = this.targets[this.round] - 14 + '%';
        this.get('[data-arc="stop"]').classList.remove('waiting');
        this.hud('Próba ' + (this.round + 1) + ' / 5');
      }
      hitAim() {
        if (this.wait) return;
        const pts = aimPoints(this.pos, this.targets[this.round]);
        this.score += pts;
        this.sound(pts === 100 ? 'bell' : pts ? 'buy' : 'fail');
        this.get('#aimMessage').textContent = pts === 100 ? 'Idealnie! +100' : pts ? 'Blisko! +60' : 'Obok! +0';
        this.all('.dots b')[this.round].textContent = pts;
        this.round++;
        this.hud('Próba ' + this.round + ' / 5');
        if (this.round === 5) {
          this.done(this.score);
          return;
        }
        this.get('[data-arc="stop"]').classList.add('waiting');
        this.wait = 650;
      }
      memory() {
        this.deck = shuffle([0, 1, 2, 3, 10, 9, 0, 1, 2, 3, 10, 9], this.rng);
        this.first = -1;
        this.wait = false;
        this.score = 1200;
        this.hud('Pary 0 / 6');
        this.preview = true;
        this.field.innerHTML =
          '<div class="memory peek">' +
          this.deck
            .map(
              (v, i) =>
                '<button aria-label="' +
                W.items[v].name +
                '" data-arc="' +
                i +
                '" disabled class="flipped">' +
                icon('star') +
                W.img('objects', W.avatar(v), '') +
                '</button>'
            )
            .join('') +
          '</div>' +
          '<p class="centered" id="matchStatus" aria-live="polite">Zapamiętaj obrazki…</p>' +
          action('hide', 'Pomiń podgląd', 'secondary');
        // Licz od chwili pojawienia się portretów, także na wolnym łączu.
        const countdown = (n) => {
          if (!this.preview || !this.running) return;
          if (!n) {
            this.hideDeck();
            return;
          }
          this.get('#matchStatus').textContent = 'Zapamiętaj układ • ' + n + ' s';
          this.after(1000, () => countdown(document.hidden ? n : n - 1));
        };
        const loaded = [...this.all('img')].map((img) =>
          img.decode ? img.decode().catch(() => {}) : Promise.resolve()
        );
        Promise.all(loaded).then(() => countdown(4));
      }
      hideDeck() {
        if (!this.preview) return;
        this.preview = false;
        this.get('.memory').classList.remove('peek');
        this.all('.memory button').forEach((btn, i) => {
          btn.disabled = false;
          btn.classList.remove('flipped');
          btn.ariaLabel = 'Karta ' + (i + 1);
        });
        const skip = this.get('[data-arc="hide"]');
        const focus = document.activeElement === skip;
        skip.remove();
        if (focus) this.get('.memory button').focus({ preventScroll: true });
        this.get('#matchStatus').textContent = 'Odkryj dwie karty z takim samym obrazkiem.';
      }
      flip(i) {
        if (this.wait || i === this.first) return;
        const btn = this.all('.memory button')[i];
        if (!btn || btn.disabled) return;
        btn.classList.add('flipped');
        const name = W.items[this.deck[i]].name;
        btn.ariaLabel = name;
        const msg = this.get('#matchStatus');
        if (this.first === -1) {
          this.sound('move');
          this.first = i;
          msg.textContent = name + '. Gdzie jest druga karta?';
          return;
        }
        const prev = this.first,
          other = this.all('.memory button')[prev];
        this.first = -1;
        if (this.deck[i] === this.deck[prev]) {
          btn.disabled = other.disabled = true;
          this.sound('match');
          this.round++;
          msg.textContent = 'Para! ' + name;
          if (this.round === 6) this.done(this.score);
        } else {
          this.score = Math.max(0, this.score - 50);
          this.wait = true;
          this.sound('fail');
          msg.textContent = name + '. Pudło! −50 pkt';
          this.after(850, () => {
            btn.classList.remove('flipped');
            other.classList.remove('flipped');
            btn.ariaLabel = 'Karta ' + (i + 1);
            other.ariaLabel = 'Karta ' + (prev + 1);
            this.wait = false;
          });
        }
        this.hud('Pary ' + this.round + ' / 6');
      }
      catch() {
        this.list = drops(this.rng);
        this.lane = 1;
        this.round = 0;
        this.field.innerHTML =
          '<div class="lanes">' +
          [0, 1, 2].map((n) => action(n, '<span>' + (n + 1) + '</span>', 'lane')).join('') +
          '<div class="drop"></div><div class="basket">' +
          icon('bag') +
          '</div></div>' +
          '<div class="btns arrows">' +
          action(0, icon('left') + ' Lewo', 'secondary') +
          action(1, 'Środek', 'secondary') +
          action(2, 'Prawo ' + icon('right'), 'secondary') +
          '</div>' +
          '<div class="row spread"><span id="catchText" class="mint">Zbieraj monety i gwiazdki</span>' +
          action('pause', 'Pauza', 'subtle') +
          '</div>';
        this.drop = this.get('.drop');
        this.basket = this.get('.basket');
        this.select(this.lane);
        this.nextDrop();
        this.onFrame = (dt) => {
          this.fall += dt / (1250 - this.round * 20);
          this.drop.style.top = this.fall * 72 + 8 + '%';
          if (this.fall < 1) return;
          const obj = this.list[this.round],
            caught = this.lane === obj.lane;
          const delta = caught ? obj.points : 0;
          this.score = Math.max(0, this.score + delta);
          const info = this.get('#catchText');
          info.textContent =
            delta > 0 ? 'Złapane! +' + delta : delta < 0 ? 'Budzik! −30' : obj.points < 0 ? 'Unik!' : 'Pudło!';
          info.className = delta < 0 ? 'pink' : 'mint';
          if (caught) this.sound(delta > 0 ? 'match' : 'fail');
          this.round++;
          if (this.round === this.list.length) {
            this.hud('Koniec trasy');
            this.done(this.score);
          } else this.nextDrop();
        };
        this.animate();
      }
      nextDrop() {
        this.hud('Przystanek ' + (this.round + 1) + ' / ' + this.list.length);
        const obj = this.list[this.round];
        this.fall = 0;
        this.drop.innerHTML = icon(obj.icon);
        this.drop.style.left = ((obj.lane + 0.5) * 100) / 3 + '%';
        this.drop.style.top = '8%';
      }
      select(n) {
        if (!Number.isInteger(n) || n < 0 || n > 2) return;
        this.lane = n;
        this.basket.style.left = ((n + 0.5) * 100) / 3 + '%';
        this.all('.lane').forEach((el, i) => el.classList.toggle('selected', n === i));
      }
      train() {
        this.route = trainPattern(this.rng);
        this.roundValue = 200;
        this.showId = 0;
        this.field.innerHTML =
          '<div class="ks-stage">' +
          W.img('objects', 20, '') +
          W.img('objects', 21, '') +
          '<b id="moodCue" role="status">Uwaga…</b></div>' +
          '<div class="ks-pattern" aria-hidden="true"></div>' +
          '<strong class="centered" id="ksTask" role="status">Zapamiętaj nastroje</strong>' +
          '<div class="ks-answer">' +
          action(0, icon('moon') + ' Śpioszek <small>A</small>', 'sleep-btn') +
          action(1, icon('fire') + ' Gniewek <small>L</small>', 'rage-btn') +
          '</div>' +
          '<div class="row spread"><b id="ksScore" class="mint"></b>' +
          action('again', icon('copy') + ' Powtórz −50', 'subtle') +
          '</div>';
        this.railButtons = [...this.all('button')];
        this.railButtons.forEach((b) => (b.disabled = true));
        this.railPhase = 'loading';
        const loaded = [...this.all('img')].map((img) =>
          img.decode ? img.decode().catch(() => {}) : Promise.resolve()
        );
        Promise.all(loaded).then(() => {
          if (this.running) this.showTrain();
        });
      }
      trainImage(mood, label) {
        this.get('.ks-stage').dataset.show = String(mood);
        this.get('#moodCue').textContent = label;
      }
      trainValue() {
        this.get('#ksScore').textContent = 'Runda · ' + this.roundValue + ' pkt';
        this.get('[data-arc="again"]').innerHTML =
          icon('copy') + (this.roundValue ? ' Powtórz −50' : ' Powtórz');
      }
      showTrain() {
        const seq = this.route[this.round];
        this.cursor = 0;
        this.railButtons.forEach((b) => (b.disabled = true));
        this.railPhase = document.hidden ? 'hidden' : 'watch';
        if (document.hidden) return;
        const session = ++this.showId;
        this.hud('Runda ' + (this.round + 1) + ' / 5');
        this.get('.ks-pattern').innerHTML = seq.map(() => '<i></i>').join('');
        this.get('#ksTask').textContent = 'Zapamiętaj kolejność';
        this.trainImage(-1, 'Uwaga…');
        this.trainValue();
        const slots = this.all('.ks-pattern i');
        let n = 0;
        const showNext = () => {
          if (session !== this.showId) return;
          if (n === seq.length) {
            this.trainImage(-1, 'Twoja kolej!');
            this.get('#ksTask').textContent = 'Powtórz pokaz • 0 / ' + seq.length;
            this.railPhase = 'answer';
            this.railButtons.forEach((b) => (b.disabled = false));
            return;
          }
          const mood = seq[n];
          slots[n].className = mood ? 'flame' : 'dream';
          this.trainImage(mood, n + 1 + ' · ' + (mood ? 'Gniewek' : 'Śpioszek'));
          this.sound(mood ? 'move' : 'click');
          this.after(this.slow ? 1050 : 645, () => {
            if (session !== this.showId) return;
            slots[n].className = '';
            this.trainImage(-1, '· · ·');
            n++;
            this.after(185, showNext);
          });
        };
        this.after(600, showNext);
      }
      pickMood(code) {
        if (this.finished || this.railPhase !== 'answer' || document.hidden) return;
        const seq = this.route[this.round];
        const message = this.get('#ksTask');
        const again = code === 'again';
        const mood = Number(code);
        if (again || mood !== seq[this.cursor]) {
          const lost = Math.min(50, this.roundValue);
          this.roundValue -= lost;
          this.trainValue();
          if (again) {
            this.showTrain();
            return;
          }
          this.sound('fail');
          message.textContent = lost
            ? 'Inny nastrój! −50 pkt. Spróbuj jeszcze raz.'
            : 'Spróbuj drugiego przycisku.';
          return;
        }
        const filled = this.all('.ks-pattern i')[this.cursor++];
        filled.className = mood ? 'flame' : 'dream';
        filled.innerHTML = icon(mood ? 'fire' : 'moon');
        this.trainImage(mood, mood ? 'Gniewek' : 'Śpioszek');
        this.sound('move');
        message.textContent = 'Powtórz pokaz • ' + this.cursor + ' / ' + seq.length;
        if (this.cursor !== seq.length) return;
        this.railPhase = 'next';
        this.railButtons.forEach((b) => (b.disabled = true));
        this.score += this.roundValue;
        this.round++;
        this.hud('Runda ' + this.round + ' / 5');
        this.sound('match');
        message.textContent =
          this.round === 5 ? 'Stacja Południe!' : 'Zgadza się! +' + this.roundValue + ' pkt';
        if (this.round === 5) {
          this.done(this.score);
          return;
        }
        this.after(840, () => {
          this.roundValue = 200;
          this.showTrain();
        });
      }
      lights() {
        const { board, moves } = puzzle(this.rng);
        this.board = board;
        this.solution = moves;
        this.history = [];
        this.field.innerHTML =
          '<div class="lights">' +
          masks.map((_, i) => action(i, icon('bolt'), 'tile')).join('') +
          '</div>' +
          '<div class="btns">' +
          action('undo', 'Cofnij', 'secondary') +
          action('hint', 'Podpowiedź −50', 'secondary') +
          '</div>';
        this.drawLights();
      }
      drawLights() {
        this.score = Math.max(0, 1200 - 50 * (Math.max(0, this.history.length - 5) + this.penalty));
        this.hud('Ruchy: ' + this.history.length);
        this.all('.tile').forEach((el, i) => {
          const lit = !!(this.board & (1 << i));
          el.classList.toggle('lit', lit);
          el.classList.remove('hinted');
          el.ariaLabel = 'Pole ' + (i + 1) + (lit ? ' zapalone' : ' zgaszone');
        });
        this.get('[data-arc="undo"]').disabled = !this.history.length;
      }
      switchLight(code) {
        if (code === 'hint') {
          if (!this.solution || this.get('.hinted')) return;
          this.penalty++;
          this.drawLights();
          const i = masks.findIndex((_, n) => !!(this.solution & (1 << n)));
          this.all('.tile')[i].classList.add('hinted');
          this.all('.tile')[i].focus({ preventScroll: true });
          return;
        }
        const move = code === 'undo' ? this.history.pop() : Number(code);
        if (!masks[move]) return;
        if (code !== 'undo') this.history.push(move);
        this.board ^= masks[move];
        this.solution ^= 1 << move;
        this.sound('move');
        this.drawLights();
        if (this.board === 65535) this.done(this.score);
      }
    }
    W.Arcade = Arcade;
  })(globalThis.WC);
  