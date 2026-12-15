(function (W) {
    'use strict';
    const $ = (id) => document.getElementById(id);
    const text = (el, v) => {
      if (el.textContent !== String(v)) el.textContent = v;
    };
    const put = (id, v) => text($(id), v);
    const attr = (el, n, v) => {
      if (el.getAttribute(n) !== String(v)) el.setAttribute(n, v);
    };
    const bar = (id, value) => {
      const pct = Number(W.clamp(value * 100, 0, 100).toFixed(2)) + '%';
      if ($(id).style.width !== pct) $(id).style.width = pct;
    };
    const display = (id, visible) => {
      const el = $(id);
      if (el.hidden === visible) el.hidden = !visible;
    };
    const delay = {};
    function showFor(id, duration) {
      clearTimeout(delay[id]);
      display(id, true);
      delay[id] = setTimeout(() => display(id, false), duration);
    }
    const compact = (n) => W.fmt(n, true);
    const now = Date.now;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const random = (list) => list[Math.floor(Math.random() * list.length)];
    function linkedRiff() {
      const r = W.parseRiff(location.hash);
      if (r) {
        // Powrót do gry lub odświeżenie ma wczytać własny zapis, bez drugiego importu.
        try {
          history.replaceState(history.state, '', location.href.split('#')[0]);
        } catch {}
      }
      return r;
    }
    let storage;
    try {
      storage = window.localStorage;
    } catch {}
    class App {
      constructor() {
        this.tab = 0;
        this.pack = 1;
        this.cards = [];
        this.store = new W.Store(storage);
        this.game = new W.Game(this.store.load());
        this.audio = new W.AudioFX(() => this.s);
        this.sparks = new W.Sparks($('sparks'), () => !this.reduced);
        this.page = '';
        this.id = 0;
        this.arcade = null;
        this.nextSave = now() + 4000;
        this.invite = W.parseChallenge(location.hash);
        this.incomingRiff = linkedRiff();
        this.bind();
        this.appearance();
        this.shop(0);
        this.resume(true);
        if (this.invite && !this.page) this.show('invitation');
        else if (location.hash.startsWith('#wyzwanie=') && !this.invite)
          this.message('Nie udało się odczytać tego wyzwania.');
        else if (this.incomingRiff && !this.page) this.show('studio');
        else if (location.hash.startsWith('#riff=') && !this.incomingRiff)
          this.message('Ten link do riffu zawiera błąd.');
        this.save();
        if (this.store.warning) this.message(this.store.warning, 5000);
        this.onTick = () => {
          if (document.hidden || this.store.conflict) return;
          this.tick();
          this.schedule();
        };
        this.schedule();
      }
      schedule() {
        clearTimeout(this.timer);
        if (document.hidden || this.store.conflict) return;
        const busy = this.s.settings.music || this.game.active(now()) || this.game.bellEnd > now();
        this.timer = setTimeout(this.onTick, busy ? 145 : this.game.e.rate ? 220 : 500);
      }
      get s() {
        return this.game.s;
      }
      get reduced() {
        return motion.matches || !this.s.settings.motion;
      }
      message(msg, ms = 2450) {
        const id = $('modal').open ? 'feedback' : 'toast';
        put(id, msg);
        showFor(id, ms);
      }
      feedback() {
        for (const event of this.game.events.splice(0)) {
          if (event.kind === 'finale') {
            this.message('Premiera gry! Strój Wojdat.dev czeka w Projekcie klasy i albumie.', 4800);
            this.audio.fx('chad');
          }
          if (event.kind === 'theme') {
            this.message('Nowy motyw w Prestiżu • ' + event.unlocked.map((x) => x[0]).join(' · '), 4700);
          }
          if (event.kind === 'day' && this.page === 'missions') this.show('missions');
          if (
            event.kind === 'badges' &&
            !this.page &&
            $('toast').hidden &&
            $('reveal').hidden &&
            this.s.clicks > 1
          ) {
            const ids = event.gained;
            this.message(
              'Odznaka • ' + W.badges[ids[0]][2] + (ids.length > 1 ? ' +' + (ids.length - 1) : ''),
              2050
            );
          }
        }
      }
      appearance() {
        const prefs = this.s.settings;
        document.body.dataset.theme = String(this.s.theme);
        document.querySelector('meta[name="theme-color"]').content = [
          '#131028',
          '#20101b',
          '#071c21',
          '#0a1330',
        ][this.s.theme];
        document.body.classList.toggle('low-motion', !prefs.motion);
        document.body.classList.toggle('high', prefs.contrast);
        if (!prefs.jokes) display('dialogue', false);
        const sound = $('sound');
        sound.innerHTML = W.icon(prefs.sound ? 'audio' : 'mute');
        sound.title = prefs.sound ? 'Wycisz efekty' : 'Włącz efekty';
        sound.setAttribute('aria-label', 'Efekty dźwiękowe');
        sound.setAttribute('aria-pressed', String(prefs.sound));
        this.audio.sync();
        if (this.onTick) this.schedule();
      }
      save(manual = false) {
        const ok = this.store.save(this.s, manual);
        if (!ok && this.store.conflict) {
          this.conflict();
          return false;
        }
        if (!ok) {
          put(
            'storageWarning',
            'Zapis lokalny jest niedostępny. Pobierz plik z postępem w ustawieniach, zanim zamkniesz grę.'
          );
          display('storageWarning', true);
          put('saveLabel', 'Bez zapisu');
        } else {
          put('saveLabel', 'Zapisano lokalnie');
        }
        this.nextSave = now() + 4000;
        this.dirty = false;
        return ok;
      }
      conflict() {
        this.store.conflict = true;
        if (this.page !== 'conflict') this.show('conflict');
      }
      resume(initial = false) {
        if (this.store.changed()) {
          this.conflict();
          return;
        }
        const t = now();
        const elapsed = t - this.s.time;
        const amount = this.game.step(t);
        this.audio.sync();
        if (elapsed > 10000) {
          this.game.bellEnd = 0;
          this.game.bellDue = t + 25000;
          this.game.streak = 0;
        }
        this.render(t);
        if (elapsed > 30000 && amount && !this.page) {
          this.offline = amount;
          this.show('away');
        }
        if (!initial) {
          this.save();
          this.schedule();
        }
      }
      tick() {
        const t = now(),
          g = this.game;
        const oldStreak = g.streak;
        const income = g.step(t);
        if (!this.page) g.bell(t);
        this.audio.music();
        // W bezczynnej grze nie odświeżamy całego sklepu ani zapisu co klatkę.
        const animated = g.active(t) || g.boosted(t) || t < g.bellEnd;
        const timer = !!(this.s.trip || this.page === 'missions' || this.page === 'trials');
        if (
          income ||
          oldStreak !== g.streak ||
          g.events.length ||
          animated ||
          this.animating ||
          (timer && Math.floor(t / 1000) !== this.lastSecond)
        )
          this.render(t);
        this.animating = animated;
        this.lastSecond = Math.floor(t / 1000);
        if (t >= this.nextSave && (this.dirty || g.e.rate)) this.save();
      }
      render(t = now()) {
        const g = this.game,
          s = g.s,
          e = g.e;
        const active = g.active(t);
        put('cash', W.fmt(s.cash));
        attr($('cash'), 'title', W.full(s.cash) + ' monet');
        put('power', '+' + compact(g.tapPower(t)));
        put('rate', '+' + compact(e.rate));
        const skin = s.skin === -1 ? s.l[0] : s.skin;
        if (this.shown !== skin) {
          $('hero').src = W.url('assets/forms/' + skin + '.webp');
          $('hero').alt = W.costume(skin).name;
          $('pocketImg').src = $('hero').src;
          document.body.dataset.tier = String(Math.floor(Math.min(skin, 16) / 4));
          this.shown = skin;
        }
        display('startingHint', s.clicks === 0);
        $('phone').classList.toggle(
          'ping',
          s.replies.some((v, i) => i <= s.best && !v)
        );
        put('formLabel', 'Forma ' + s.l[0] + '/' + W.MAX_FORM);
        attr($('formButton'), 'title', W.forms[s.l[0]].name + ' • Album form');
        if (s.pet !== this.pet) {
          this.pet = s.pet;
          if (s.pet >= 0) {
            $('petButton').innerHTML = W.img('objects', s.pet, '');
            $('petButton').title = W.items[s.pet].name + ' • Wyprawy';
          }
          display('petButton', s.pet >= 0);
        }
        const note = s.guest;
        display('guest', note.left === 0 || !!note.boost);
        $('classLink').classList.toggle('ping', note.left === 0);
        if (!note.left || note.boost) {
          const face = W.guestAvatar(note.visits - (note.boost ? 1 : 0));
          if (this.guestFace !== face) {
            $('guestPic').innerHTML = W.img('objects', face, '');
            this.guestFace = face;
          }
          $('guest').classList.toggle('extra', !!note.boost);
          put('guestLabel', note.boost ? '×2 · ' + note.boost : 'Wojtyła!');
          const info = note.boost
            ? 'Wojtyła • Pozostało podwójnych klików ' + note.boost
            : 'Wojtyła jest online! Odbierz bonus (W)';
          attr($('guest'), 'aria-label', info);
          attr($('guest'), 'title', info);
        }
        display('ksSwitch', !!s.l[9]);
        if (s.l[9]) {
          const k = s.ks;
          if (this.shownMode !== k.mode) {
            this.shownMode = k.mode;
            $('ksSwitch').classList.toggle('rage', !!k.mode);
            $('ksIcon').innerHTML = W.icon(k.mode ? 'fire' : 'moon');
          }
          const label = k.mode
            ? k.copies
              ? '×2 · ' + k.copies
              : 'Gniewek'
            : k.copies >= 30
              ? 'Obudź · ' + k.copies
              : k.copies + '/30';
          put('ksLabel', label);
          const info =
            'Ksawery • ' +
            W.moods[k.mode] +
            ' • Kopie ' +
            k.copies +
            '. ' +
            (k.mode ? 'Uśpij' : 'Obudź') +
            ' (K)';
          attr($('ksSwitch'), 'title', info);
          attr($('ksSwitch'), 'aria-label', info);
          if (this.page === 'item' && this.id === 9 && $('ksCopies')) {
            put('ksCopies', k.copies + ' / ' + (k.copies > 30 ? 67 : 30));
            bar('ksMeter', k.copies / (k.copies > 30 ? 67 : 30));
          }
        }
        display('aura', s.clicks >= 20);
        const ready = g.canCast(t, 0);
        $('aura').classList.toggle('ready', ready);
        $('aura').classList.toggle('active', !!s.aura.hits || g.boosted(t));
        const auraLabel = g.boosted(t)
          ? '×3 · ' + Math.ceil((s.aura.until - t) / 1000) + ' s'
          : s.aura.hits
            ? 'Krytyki · ' + s.aura.hits
            : ready
              ? 'Użyj mocy'
              : 'Aura ' + s.aura.charge + '/67';
        put('auraText', auraLabel);
        if (this.page === 'aura' && this.auraLabel !== auraLabel) this.show('aura');
        this.auraLabel = auraLabel;
        display('bell', g.bellEnd > t && !this.page);
        if (!$('pocket').hidden) {
          put('pocketValue', compact(s.cash));
          put('pocketGain', '+' + compact(g.tapPower(t)));
          display('pocketBell', g.bellEnd > t && !this.page);
        }
        if (g.bellEnd > t) bar('bellTime', (g.bellEnd - t) / 7000);
        $('comboBox').classList.toggle('hot', active);
        put('combo', 'Combo ×' + (active ? W.comboText(e.combo) : 1));
        put('comboCount', active ? Math.ceil((g.comboEnd - t) / 1000) + ' s' : g.streak + ' / ' + e.limit);
        bar('comboFill', active ? (g.comboEnd - t) / g.comboLength : g.streak / e.limit);
        if (this.seg !== e.limit) {
          this.seg = e.limit;
          $('comboFill').parentElement.style.setProperty('--seg', 100 / e.limit + '%');
        }
        this.updateCards();
        const q = g.mission();
        put('missionTitle', 'Misja #' + (s.mission + 1));
        put('objective', q.label);
        put('progress', compact(Math.min(q.target, q.current)) + ' / ' + compact(q.target));
        bar('progressFill', q.current / q.target);
        put('reward', '+' + compact(q.reward) + ' monet');
        if ($('claim').disabled === q.ready) $('claim').disabled = !q.ready;
        $('missionsLink').classList.toggle(
          'ping',
          W.dailyList(s).some((v) => v.ready)
        );
        $('prestigeLink').classList.toggle('ping', W.prestige(s) > 0 || W.starsLeft(s) > 0);
        const pending = s.trip && s.trip.end <= t;
        $('petsTab').classList.toggle('ping', !!pending);
        if (this.tab === 1) {
          const label = s.trip
            ? pending
              ? 'Odbierz łup'
              : 'Wyprawa · ' + W.time(s.trip.end - t)
            : 'Pety i wyprawy';
          if (label !== this.tripLabel) {
            this.tripLabel = label;
            $('tripsLink').innerHTML = W.icon('bus') + label + W.icon('right');
          }
        }
        if (this.page === 'trip' && s.trip && $('collect')) {
          $('collect').disabled = !pending;
          put('collect', pending ? 'Odbierz łup' : W.time(s.trip.end - t));
        }
        if (this.page === 'trials' && $('trialTime')) {
          const duration = W.trialResults(s, t)[0];
          put('trialTime', duration ? W.time(duration) : '00:00');
        }
        if (this.page === 'missions') {
          if (q.ready !== this.questReady || (q.key === 'earned' && this.nextQuestRefresh < t)) {
            this.show('missions');
          }
          const midnight = new Date(t);
          midnight.setHours(24, 0, 0, 0);
          put('midnight', 'Do zmiany ' + W.time(midnight - t));
        }
        this.feedback();
      }
      shop(tab) {
        this.tab = tab;
        document
          .querySelectorAll('[data-shop]')
          .forEach((b) => (b.ariaPressed = String(+b.dataset.shop === tab)));
        put('shopTitle', ['Twoja ekipa', 'Twoje pety', 'Gadżety'][tab]);
        display('tripsLink', tab === 1);
        const cards = $('cards');
        cards.replaceChildren();
        cards.classList.toggle('crew', tab === 0);
        this.cards = W.groups[tab]
          .map((n) => W.items[n])
          .map((it) => {
            const i = it.id,
              row = document.createElement('div');
            row.className = 'item';
            row.innerHTML =
              '<button data-go="item" data-id="' +
              i +
              '" class="portrait" title="Szczegóły • ' +
              it.name +
              '" aria-label="Szczegóły • ' +
              it.name +
              '">' +
              W.img('objects', W.avatar(i, this.s.l[i], this.s.ks.mode), '') +
              '<span class="mini" hidden>' +
              W.icon('star') +
              '</span></button>' +
              '<button class="buy" data-action="buy" data-id="' +
              i +
              '"><span class="desc"><span class="name">' +
              it.name +
              (i === 9
                ? '<span class="ks-nick"> „Kserko”</span>'
                : i === 10
                  ? '<span class="ks-nick"> „Szynek”</span>'
                  : '') +
              '</span><span class="level"></span><span class="gain"></span></span><span class="price">' +
              W.icon('coin') +
              '<span></span></span></button>';
            cards.append(row);
            const get = (sel) => row.querySelector(sel);
            return {
              i,
              row,
              buy: get('.buy'),
              img: get('img'),
              mini: get('.mini'),
              level: get('.level'),
              gain: get('.gain'),
              price: get('.price span'),
              coin: get('.price .ico'),
            };
          });
        this.updateCards();
      }
      updateCards() {
        const g = this.game,
          s = g.s;
        const mark = [...s.l, s.pet, s.ks.mode, g.totalBadges, g.e.tap, g.e.rate, this.pack].join('/');
        this.cards.forEach((c) => {
          const i = c.i,
            level = s.l[i],
            it = W.items[i],
            q = W.quote(s, i, this.pack);
          c.row.classList.toggle('can', q.can || (!c.i && !!q.full));
          const stamp = mark + ':' + q.n;
          if (c.stamp === stamp) return;
          c.stamp = stamp;
          c.mini.hidden = i !== s.pet;
          if (i === 0 && c.form !== level) {
            c.form = level;
            c.img.src = W.url(level ? 'assets/forms/' + level + '.webp' : 'assets/objects/0.webp');
          }
          if (i === 1 || i === 2 || i === 9 || i === 10) {
            const avatar = W.avatar(i, level, s.ks.mode);
            if (c.avatar !== avatar) {
              c.img.src = W.url('assets/objects/' + avatar + '.webp');
              c.avatar = avatar;
            }
          }
          const main = i === 0 ? 'Forma ' + level + '/' + W.MAX_FORM : 'Poz. ' + level;
          text(
            c.level,
            main +
              (q.n > 1 ? ' → ' + (level + q.n) : i === s.pet ? ' · Aktywny' : '') +
              (i === 9 ? (s.ks.mode ? ' · Gniewek' : ' · Śpioszek') : '')
          );
          if (i === 9) c.row.classList.toggle('rage', !!s.ks.mode);
          c.coin.style.display = q.full ? 'none' : '';
          text(c.price, q.full ? (i ? 'Max' : 'Dyplom') : compact(q.cost));
          c.buy.title = q.full
            ? 'Osiągnięto maksymalny poziom'
            : (i ? 'Kup poziomy: ' + q.n : 'Nowa forma: ' + W.forms[level + 1].name) +
              ' • ' +
              W.full(q.cost) +
              ' monet';
          if (i === 0 && q.full) c.buy.title = 'Odbierz dyplom gigachada';
          attr(c.buy, 'aria-label', it.name + '. ' + c.buy.title);
          c.buy.disabled = q.full && i > 0;
          let gain = 'Maksymalny poziom';
          if (!q.full) {
            if (!i) gain = 'Nowa forma · ×1,7';
            else if (i < 6 || i === 9) {
              const l = s.l.slice();
              l[i] += q.n;
              const key = it.type === 'tap' || (i === 9 && s.ks.mode) ? 'tap' : 'rate';
              const projected = W.economy(
                i >= 3 && i <= 5 && s.pet === -1 ? { ...s, pet: i } : s,
                l,
                g.totalBadges
              );
              gain = '+' + compact(projected[key] - g.e[key]) + (key === 'tap' ? ' / klik' : ' / sek.');
            } else if (i === 10) gain = '+' + W.comboText(q.n / 5) + ' do combo';
            else if (i === 8) gain = '+' + q.n * 2 + ' s combo';
            else gain = '+' + q.n * it.effect + '% ' + (i === 6 ? 'do kliku' : 'do dochodu');
          } else if (!i) gain = 'Absolutny gigachad';
          text(c.gain, gain);
          c.gain.classList.toggle('special', i === 0);
        });
      }
      click(e) {
        if (this.page || this.store.conflict) return;
        const t = now(),
          before = this.s.clicks;
        const { amount, crit, combo, copied, guestBoost, arrived } = this.game.click(t);
        const mult = (crit ? 3 : 1) * (copied ? 2 : 1) * (guestBoost ? 2 : 1);
        this.audio.fx(combo ? 'combo' : crit ? 'crit' : 'click', this.game.streak % 8);
        if (e.currentTarget === $('pocketHit')) {
          if (!this.reduced && $('pocketValue').animate)
            $('pocketValue').animate([{ color: '#fff' }, { color: '#ffda4b' }], { duration: 225 });
        } else
          this.sparks.pop(
            e,
            (mult > 1 ? '×' + mult + ' ' : '') + '+' + compact(amount),
            crit,
            combo,
            amount,
            copied || guestBoost
          );
        if (copied && !this.s.ks.copies)
          this.message('Ksero puste. Uśpij Ksawerego pod ikoną ognia lub klawiszem K.');
        if (arrived) {
          this.audio.fx('bell');
          this.message('Wojtyła jest online! Kliknij jego portret lub naciśnij W.', 4200);
        }
        if (
          !arrived &&
          this.s.settings.jokes &&
          $('reveal').hidden &&
          (this.s.clicks === 67 || this.s.clicks % 113 === 0)
        ) {
          const who = this.s.clicks === 67 ? 2 : Math.floor(Math.random() * W.crew.length);
          const line = this.s.clicks === 67 ? 'SZEŚĆ SIEDEM. To wciąż numer autobusu.' : random(W.banter[who]);
          put('dialogue', W.items[W.crew[who]].name + ' • ' + line);
          showFor('dialogue', 2800);
        }
        this.dirty = true;
        if (!before || arrived) this.save();
        if (combo) this.schedule();
        this.render(t);
      }
      buy(i, pack) {
        const q = this.game.buy(now(), i, pack);
        if (q.full) return;
        if (!q.can) {
          this.message('Brakuje ' + W.fmt(q.cost - this.s.cash) + ' monet', 1650);
          return;
        }
        if (!i) {
          this.close();
          display('dialogue', false);
          const f = W.forms[this.s.l[0]];
          $('reveal').innerHTML =
            '<b>' + f.name + '</b>' + (this.s.settings.jokes ? f.line : 'Forma ' + f.id + ' · ' + f.place);
          showFor('reveal', 3500);
          this.audio.fx(f.id === W.MAX_FORM ? 'star' : 'chad');
          this.sparks.pop(null, '', false, true);
          if ($('scene').getBoundingClientRect().top < 0)
            $('scene').scrollIntoView({ block: 'center', behavior: this.reduced ? 'auto' : 'smooth' });
        } else {
          this.audio.fx('buy');
          if (this.page === 'item') this.show('item', i);
          if (i === 9 && this.s.l[9] === q.n && !this.page) {
            this.message('Kserko ładuje kopie! Obudź go księżycem na obrazku lub klawiszem K.', 4400);
          } else if (
            (i === 1 || i === 2 || i === 10) &&
            W.avatar(i, this.s.l[i] - q.n) !== W.avatar(i, this.s.l[i])
          ) {
            this.message(W.items[i].name + ' • Nowy wygląd!');
          } else if (this.s.l[i] === q.n && this.s.settings.jokes)
            this.message(W.items[i].name + ' • ' + W.items[i].line);
          else if ((i <= 5 || i === 9) && Math.floor(this.s.l[i] / 10) !== Math.floor((this.s.l[i] - q.n) / 10))
            this.message(W.items[i].name + ' • Premia za poziomy!', 1600);
        }
        this.finish();
      }
      finish() {
        this.render();
        this.save();
      }
      show(page, id = 0) {
        if (this.store.conflict && page !== 'conflict') return;
        if (this.arcade) {
          this.arcade.stop();
          this.arcade = null;
        }
        if (page === 'chat' && id < 0) {
          id = this.s.replies.findIndex((v, i) => i <= this.s.best && !v);
          if (id < 0) id = this.s.best;
        }
        const dialog = $('modal'),
          body = $('page');
        const same = this.page === page && this.id === id;
        const y = same ? body.scrollTop : 0;
        const prev = document.activeElement;
        const active = same && prev?.dataset.action ? { ...prev.dataset } : null;
        this.page = page;
        this.id = id;
        const view = W.view(page, id, this);
        display('toast', false);
        display('feedback', false);
        dialog.classList.toggle('wide', !!view.wide);
        $('modalTitle').innerHTML = view.title;
        $('close').hidden = page === 'conflict';
        body.innerHTML = view.html;
        if (!dialog.open) dialog.showModal();
        const selected =
          active &&
          [...body.querySelectorAll('button[data-action]')].find(
            (a) => a.dataset.action === active.action && a.dataset.id === active.id && !a.disabled
          );
        if (selected) selected.focus({ preventScroll: true });
        else if (!same && page !== 'conflict') $('close').focus({ preventScroll: true });
        body.scrollTop = y;
        if (page === 'missions') {
          this.questReady = this.game.mission().ready;
          this.nextQuestRefresh = now() + 1000;
        }
        if (page === 'settings' && W.offline.supported) this.offlineInfo();
        if (page === 'meme') new W.Meme($('memeStudio'), id, (msg) => this.message(msg));
        if (page === 'share' && $('shareLink')) {
          $('shareLink').value = W.challengeURL(
            location.href,
            W.encodeChallenge(id, this.result.seed, this.result.score)
          );
        }
        if (page === 'studio') this.arcade = new W.Studio($('studioRoot'), this);
        if (page === 'match') {
          this.arcade = new W.Duel(
            $('duelRoot'),
            !!id,
            this.s,
            (fx) => this.audio.fx(fx),
            (m) => {
              const award = this.game.duel(now(), m);
              this.finish();
              return award;
            }
          );
        }
        if (page === 'play') {
          const rival = this.rival;
          const seed = rival ? rival.seed : W.roundSeed();
          this.arcade = new W.Arcade(
            $('arcadeRoot'),
            id,
            (fx) => this.audio.fx(fx),
            (score) => {
              this.result = { ...this.game.play(now(), id, score), seed, rival };
              this.audio.fx(this.result.card ? 'star' : 'claim');
              this.show('result', id);
              this.finish();
            },
            this.reduced,
            seed
          );
        }
      }
      async copyText(field, link) {
        if (!field) return;
        field.focus();
        field.select();
        try {
          await navigator.clipboard.writeText(field.value);
          if (field.isConnected) this.message(link ? 'Link skopiowany!' : 'Kod skopiowany!');
        } catch {
          if (field.isConnected)
            this.message('Zaznaczono tekst. Użyj opcji „Kopiuj” na swoim urządzeniu.', 3800);
        }
      }
      async offlineInfo() {
        const btn = $('offlineSwitch'),
          info = $('offlineInfo');
        if (!btn) return;
        btn.disabled = true;
        if (this.installing) {
          text(info, 'Pobieranie plików gry…');
          return;
        }
        try {
          const reg = await W.offline.current();
          this.cached = !!reg;
          text(
            info,
            reg
              ? 'Kopia na tym urządzeniu jest aktywna. Wyłączenie trybu offline zachowa zapis gry.'
              : 'Pobierz wszystkie ilustracje i pliki gry (ok. 6 MB). Potem wystarczy otworzyć ten sam adres.'
          );
          text(btn, reg ? 'Wyłącz tryb offline' : 'Pobierz do gry offline');
          btn.disabled = false;
        } catch {
          text(info, 'Przeglądarka nie pozwala na instalację w tym miejscu.');
          btn.hidden = true;
        }
      }
      async toggleOffline() {
        if (this.installing) return;
        this.installing = true;
        this.offlineInfo();
        try {
          if (this.cached) await W.offline.disable();
          else await W.offline.enable();
          this.message(this.cached ? 'Wyłączono tryb offline.' : 'Gra gotowa do uruchomienia bez internetu.');
        } catch {
          this.message('Nie udało się zmienić trybu offline. Sprawdź połączenie i wolne miejsce.', 4200);
        } finally {
          this.installing = false;
          this.offlineInfo();
        }
      }
      close() {
        if (this.store.conflict) return;
        if (this.arcade) {
          this.arcade.stop();
          this.arcade = null;
        }
        if ($('modal').open) $('modal').close();
        this.page = '';
        this.pending = null;
        display('feedback', false);
      }
      changeState(s, message) {
        if (this.store.changed()) {
          this.conflict();
          return;
        }
        this.game.step(now());
        if (this.store.available && !this.save() && this.store.conflict) return;
        this.game = new W.Game(s);
        this.game.step(now());
        this.close();
        this.shop(0);
        this.appearance();
        display('dialogue', false);
        display('reveal', false);
        this.render();
        this.save(true);
        this.message(message);
      }
      export() {
        if (!this.store.conflict) this.game.step(now());
        const blob = new Blob([JSON.stringify(this.s, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob),
          a = document.createElement('a');
        a.href = url;
        a.download = 'wojdat-' + new Date().toISOString().slice(0, 10) + '.json';
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 20000);
        this.message('Przygotowano plik zapisu.');
      }
      preview(raw) {
        try {
          const pending = W.decode(raw);
          this.pending = pending;
          this.show('import');
        } catch {
          this.message('Nie udało się odczytać zapisu. Sprawdź plik JSON i wersję gry.', 4300);
        }
      }
      action(name, id) {
        if (this.store.conflict && !['export', 'reload'].includes(name)) return;
        const g = this.game,
          t = now(),
          s = this.s;
        switch (name) {
          case 'close':
            this.close();
            return;
          case 'offline':
            this.toggleOffline();
            return;
          case 'print':
            window.print();
            return;
          case 'top':
            window.scrollTo({ top: 0, behavior: this.reduced ? 'auto' : 'smooth' });
            return;
          case 'buy':
            if (!id && s.l[0] === W.MAX_FORM) this.show('diploma');
            else this.buy(id, this.pack);
            return;
          case 'one':
            this.buy(id, 1);
            return;
          case 'sound':
            s.settings.sound = !s.settings.sound;
            this.appearance();
            this.audio.fx('nav');
            break;
          case 'claim':
          case 'daily': {
            const reward = name === 'claim' ? g.claim(t) : g.claimDaily(t, id);
            if (this.page === 'missions') this.show('missions');
            if (reward) {
              this.audio.fx('claim');
              this.message('Misja zaliczona! +' + compact(reward));
            }
            break;
          }
          case 'bell': {
            const n = g.ring(t);
            if (n) {
              this.audio.fx('bell');
              this.sparks.pop(null, '+' + compact(n), false, true);
              this.message('Złoty dzwonek! +' + compact(n));
            }
            break;
          }
          case 'visit': {
            const reward = g.visit(t, id);
            if (!reward) return;
            this.close();
            this.audio.fx('star');
            display('dialogue', false);
            this.sparks.pop(null, '', false, true);
            this.message(
              'Wojtyła • ' + (id ? 'Podwójna moc na 33 kliki!' : '+' + compact(reward.amount) + ' monet!'),
              3200
            );
            break;
          }
          case 'switch':
          case 'mood': {
            const mode = name === 'switch' ? 1 - s.ks.mode : id;
            if (!g.mood(t, mode)) return;
            if (this.page === 'item') this.show('item', 9);
            this.audio.fx(mode ? 'combo' : 'move');
            const line = mode
              ? s.ks.copies
                ? ' · Kopie ×2 na ' + s.ks.copies + ' klików'
                : ' · Ksero puste'
              : ' · Ładuje kopie';
            this.message(W.moods[mode] + line);
            break;
          }
          case 'cast': {
            const effect = g.cast(t, id);
            if (!effect) {
              this.message(
                s.aura.charge < 67 ? 'Naładuj aurę do 67 klików.' : 'Ta moc jest jeszcze niedostępna.'
              );
              return;
            }
            this.close();
            this.audio.fx(id === 2 ? 'bass' : 'star');
            display('dialogue', false);
            this.sparks.pop(null, '', false, true);
            this.message(
              W.powers[id][0] +
                (effect.amount
                  ? ' • +' + compact(effect.amount)
                  : id === 0
                    ? ' • ×3 przez 10 s'
                    : id === 3
                      ? ' • 67 kopii ×2!'
                      : id === 4
                        ? ' • +20 s combo!'
                        : ' • 21 krytyków!')
            );
            break;
          }
          case 'reply':
            if (g.reply(t, this.id, id)) {
              this.audio.fx('match');
              this.show('chat', this.id);
              if (s.replies.every(Boolean)) this.message('Sekretny strój • Mistrz czatu!');
            }
            break;
          case 'wear':
            if (!W.wearable(s, id)) return;
            s.skin = id === s.l[0] ? -1 : id;
            display('reveal', false);
            this.close();
            this.audio.fx(id === 21 ? 'chad' : 'buy');
            if (id === 21) this.sparks.pop(null, '', false, true);
            break;
          case 'equip':
            if (g.choosePet(t, id)) {
              this.audio.fx('match');
              this.show(this.page, this.id);
              this.message(id === -1 ? 'Towarzysz odłączony.' : 'Aktywny pet • ' + W.items[id].name);
            }
            break;
          case 'shop-pets':
            this.close();
            this.shop(1);
            return;
          case 'send':
            if (g.send(t, id)) {
              this.audio.fx('trip');
              this.show('trip');
            }
            break;
          case 'collect':
            this.loot = g.collect(t);
            if (this.loot) {
              this.audio.fx('level');
              this.show('loot');
            }
            break;
          case 'theme':
            if (g.theme(id)) {
              this.appearance();
              this.show('trials', this.id);
              this.audio.fx('buy');
              this.message(id ? 'Motyw • ' + W.trials[id - 1][0] : 'Motyw klasyczny');
            }
            break;
          case 'talent':
            if (g.talent(t, id)) {
              this.show('prestige');
              this.audio.fx('buy');
            }
            break;
          case 'prestige': {
            const earned = g.reset(t);
            if (earned) {
              this.close();
              this.shop(0);
              this.message('Nowy semestr! Gwiazdki +' + earned);
              this.audio.fx('star');
              display('reveal', false);
              display('dialogue', false);
            }
            break;
          }
          case 'duel':
            this.show('match', id);
            return;
          case 'join': {
            const field = $('challengeCode');
            const invite = W.parseChallenge(field.value);
            if (!invite) {
              field.focus();
              field.select();
              this.message('Sprawdź kod. Skopiuj go w całości z ekranu wyniku.', 3500);
              return;
            }
            this.invite = invite;
            this.show('invitation');
            return;
          }
          case 'copy':
            this.copyText($(id ? 'shareLink' : 'shareCode'), !!id);
            return;
          case 'retry':
          case 'accept':
          case 'start':
            this.rival = name === 'accept' ? this.invite : name === 'retry' ? this.result.rival : null;
            this.show('play', id);
            return;
          case 'export':
            this.export();
            return;
          case 'import':
            $('file').click();
            return;
          case 'undo-save':
            this.preview(this.store.prior());
            return;
          case 'wipe':
            this.changeState(W.fresh(), 'Gra wyzerowana.');
            return;
          case 'apply':
            if (this.pending) this.changeState(this.pending, 'Zapis wczytany!');
            return;
          case 'reload':
            location.reload();
            return;
        }
        this.finish();
      }
      bind() {
        $('hit').addEventListener('click', (e) => this.click(e));
        $('pocketHit').addEventListener('click', (e) => this.click(e));
        if ('IntersectionObserver' in window) {
          const observer = new IntersectionObserver(([entry]) => {
            display('pocket', !entry.isIntersecting && entry.boundingClientRect.top < 0);
            if (!$('pocket').hidden) this.render();
          });
          observer.observe(document.querySelector('.scoreboard'));
        }
        document.addEventListener('pointerdown', () => this.audio.start(), { passive: true });
        document.addEventListener('click', (e) => {
          const b = e.target.closest('button');
          if (!b || b.disabled) return;
          const { action, go, id, shop, pack } = b.dataset;
          if (go) {
            this.audio.fx('nav');
            this.show(go, Number(id) || 0);
          }
          if (action) this.action(action, Number(id) || 0);
          if (shop !== undefined) {
            this.audio.fx('nav');
            this.shop(+shop);
          }
          if (pack !== undefined) {
            this.pack = +pack;
            document
              .querySelectorAll('[data-pack]')
              .forEach((x) => (x.ariaPressed = String(+x.dataset.pack === this.pack)));
            this.updateCards();
          }
        });
        const held = new Set();
        document.addEventListener(
          'keydown',
          (e) => {
            if (e.target?.tagName === 'INPUT' && e.target.type === 'text') {
              if (e.target.id === 'challengeCode' && e.key === 'Enter' && !e.repeat && !e.isComposing) {
                e.preventDefault();
                this.action('join');
              }
              return;
            }
            const key = e.code || e.key;
            const trigger = e.key === 'Enter' || e.key === ' ' || e.code === 'Space';
            if (trigger) {
              // Natywny przycisk dostaje tylko pierwsze keydown i jedno keyup.
              if (e.repeat || held.has(key)) {
                e.preventDefault();
                return;
              }
              held.add(key);
            }
            if (e.repeat || e.isComposing || e.altKey || e.ctrlKey || e.metaKey) return;
            if (trigger) this.audio.start();
            if (this.page) {
              this.arcade?.key(e);
              return;
            }
            if (e.key.toLowerCase() === 'w' && !document.hidden) {
              this.show('visit');
              return;
            }
            if (e.key.toLowerCase() === 'k' && this.s.l[9] && !document.hidden) {
              this.action('switch');
              return;
            }
            if (['1', '2', '3', '4', '5'].includes(e.key) && this.s.clicks >= 20 && !document.hidden) {
              this.action('cast', Number(e.key) - 1);
              return;
            }
            if (trigger && e.target === document.body) {
              e.preventDefault();
              this.click(e);
            } else if (e.key.toLowerCase() === 'd' && !document.hidden && this.game.bellEnd > now())
              this.action('bell');
          },
          true
        );
        document.addEventListener('keyup', (e) => held.delete(e.code || e.key), true);
        window.addEventListener('blur', () => held.clear());
        $('modal').addEventListener('cancel', (e) => {
          e.preventDefault();
          this.close();
        });
        $('modal').addEventListener('click', (e) => {
          if (e.target !== $('modal') || this.arcade) return;
          const r = $('modal').getBoundingClientRect();
          if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
            this.close();
        });
        $('page').addEventListener('input', (e) => {
          const input = e.target,
            k = input.dataset.setting;
          if (input.id === 'nickname') {
            put('student', input.value.trim() || 'Wojdat');
            return;
          }
          if (!k) return;
          this.s.settings[k] = k === 'volume' ? Number(input.value) : input.checked;
          this.audio.start();
          this.appearance();
          this.audio.music();
          this.save();
        });
        $('file').addEventListener('change', async (e) => {
          const f = e.target.files[0];
          e.target.value = '';
          if (!f) return;
          if (f.size > 65536) {
            this.message('Plik zapisu jest za duży.');
            return;
          }
          try {
            this.preview(await f.text());
          } catch {
            this.message('Nie można otworzyć tego pliku.');
          }
        });
        document.addEventListener('visibilitychange', () => {
          this.arcade?.visibility();
          if (document.hidden) {
            clearTimeout(this.timer);
            held.clear();
            this.audio.sync();
            if (!this.store.conflict) {
              this.game.step(now());
              this.save();
            }
          } else this.resume();
        });
        window.addEventListener('pagehide', () => {
          if (!document.hidden && !this.store.conflict) {
            this.game.step(now());
            this.save();
          }
        });
        window.addEventListener('pageshow', (e) => {
          if (e.persisted && !document.hidden) this.resume();
        });
        window.addEventListener('hashchange', () => {
          if (location.hash.startsWith('#riff=')) {
            const riff = linkedRiff();
            if (!riff) {
              this.message('Ten link do riffu zawiera błąd.');
              return;
            }
            if (this.page === 'studio') {
              // Zachowaj bieżącą pracę, gdy ktoś otwiera kolejny link w trakcie edycji.
              $('riffIn').value = W.encodeRiff(riff);
              $('riffIn').closest('details').open = true;
              $('riffIn').focus();
              this.message('Nowy riff czeka w polu pod edytorem.');
            } else {
              this.incomingRiff = riff;
              if (!this.page) this.show('studio');
              else this.message('Nowy riff czeka w studiu Antka.');
            }
            return;
          }
          if (!location.hash.startsWith('#wyzwanie=')) return;
          const invite = W.parseChallenge(location.hash);
          if (!invite) {
            this.message('Nie udało się odczytać tego wyzwania.');
            return;
          }
          this.invite = invite;
          if (!this.page || ['arcade', 'join', 'invitation'].includes(this.page)) this.show('invitation');
          else this.message('Nowe wyzwanie czeka w Minigrach.');
        });
        window.addEventListener('storage', (e) => {
          if ((e.key === W.KEY || e.key === null) && this.store.changed()) this.conflict();
        });
      }
    }
    new App();
  })(globalThis.WC);
  