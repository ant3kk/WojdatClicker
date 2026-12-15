(function (W) {
    'use strict';
    const pl = new Intl.NumberFormat('pl-PL', { maximumFractionDigits: 0 });
    const full = (n) => pl.format(Math.floor(n));
    const fmt = (n, short = false) => {
      if (!Number.isFinite(n)) return 'Max';
      if (n < (short ? 10000 : 1000000)) return full(n);
      const units = ['', 'tys.', 'mln', 'mld', 'bln', 'bld', 'tryl.'];
      const k = Math.floor(Math.log10(n) / 3);
      const val = n / 1000 ** k;
      const d = val >= 100 ? 0 : val >= 10 ? 1 : 2;
      return (
        (Math.floor(val * 10 ** d) / 10 ** d).toString().replace('.', ',') +
        (units[k] ? ' ' + units[k] : 'e' + 3 * k)
      );
    };
    const time = (ms) => {
      const sec = Math.max(0, Math.ceil(ms / 1000));
      const pad = (n) => String(n).padStart(2, '0');
      return (
        (sec >= 3600 ? Math.floor(sec / 3600) + ':' : '') + pad(Math.floor(sec / 60) % 60) + ':' + pad(sec % 60)
      );
    };
    const img = (type, id, alt, lazy = false) =>
      '<img src="' +
      W.url('assets/' + type + '/' + id + '.webp') +
      '" alt="' +
      alt +
      '" draggable="false"' +
      (lazy ? ' loading="lazy"' : '') +
      '>';
    W.comboText = (x) => x.toFixed(1).replace(/\.0$/, '').replace('.', ',');
    const postcard = (id, alt = '') =>
      id === 6 ? img('objects', 27, alt) : id === 5 ? img('objects', 23, alt) : img('album', id, alt);
    const icon = W.icon;
    const money = (n) =>
      '<span class="row gold value" title="' + full(n) + '">' + icon('coin') + fmt(n, true) + '</span>';
    const bar = (n, max) =>
      '<div class="bar"><span style="width:' + W.clamp((100 * n) / max, 0, 100) + '%"></span></div>';
    const act = (label, action, id = '', style = 'primary', disabled = false) =>
      '<button class="' +
      style +
      '" data-action="' +
      action +
      '" data-id="' +
      id +
      '"' +
      (disabled ? ' disabled' : '') +
      '>' +
      label +
      '</button>';
    const go = (label, page, id = '', style = 'secondary') =>
      '<button class="' + style + '" data-go="' + page + '" data-id="' + id + '">' + label + '</button>';
    const back = (label, page, id = '') => go(icon('left') + label, page, id, 'subtle back');
    const list = (items, render) => items.map(render).join('');
    const head = (text, sub = '') => '<div class="row spread"><h3>' + text + '</h3>' + sub + '</div>';
    const point = (k, v) =>
      '<div class="row spread fact"><span>' + k + '</span><strong>' + v + '</strong></div>';
    const art = (text, ic) =>
      '<div class="feature"><span class="large-icon">' + icon(ic) + '</span><div>' + text + '</div></div>';
    const thumb = (ic) => '<span class="thumb">' + icon(ic) + '</span>';
    const details = (title, desc) => '<details><summary>' + title + '</summary><p>' + desc + '</p></details>';
  
    // Tekst i grafika pochodzą z katalogu gry. Import przyjmuje wyłącznie liczby i wartości logiczne.
    function view(page, id, app) {
      const { game: g, store, result, pending } = app,
        s = g.s,
        e = g.e;
      const m = W.metrics(s),
        l = s.l;
      const title = (name, ic, html, wide = false) => ({ title: icon(ic) + name, html, wide });
      const albumTabs = ['Formy', 'Odznaki', 'Naklejki', 'Pocztówki'];
      const now = Date.now();
      const projectLink = () =>
        go(
          icon('code') + ' Projekt klasy · ' + W.projectCount(s) + ' / ' + W.project.length + icon('right'),
          'project',
          0,
          'secondary school-project'
        );
      switch (page) {
        case 'project': {
          const finished = W.projectCount(s),
            done = finished === W.project.length;
          return title(
            'Projekt klasy',
            'code',
            back('Klasa 3 · ZST', 'school') +
              (done
                ? '<div class="finale">' +
                  img('forms', 21, 'Premiera w pracowni ZST') +
                  '<div><small>Wszystko gotowe!</small><h3>Wojdat.dev</h3></div></div>' +
                  '<p>Wcisnęli Enter. Zamiast prezentacji otworzył się Wojdat Clicker. Z całej szkoły słychać już było tylko klikanie i bas.</p>' +
                  '<div class="btns">' +
                  act(icon('star') + ' Załóż strój', 'wear', 21) +
                  go(icon('card') + ' Zrób mema', 'meme', 21) +
                  '</div>'
                : '<p>Oddajemy grę na zaliczenie w ZST. Każdy z ekipy ma swoją część. Skompletuj wszystkie, żeby odblokować strój Wojdat.dev. Możesz działać w dowolnej kolejności.</p>') +
              head('Premiera gry', '<b class="gold">' + finished + ' / ' + W.project.length + '</b>') +
              bar(finished, W.project.length) +
              '<div class="project-grid">' +
              list(W.project, ([who, name, a, b, line]) => {
                const ok = a[1](s) && b[1](s);
                const face = who < 0 ? 2 : W.avatar(who, l[who], s.ks.mode);
                const label = who < 0 ? 'Wojtyła' : W.items[who].name;
                return (
                  '<div class="chapter-project' +
                  (ok ? ' complete' : '') +
                  '">' +
                  '<div class="row">' +
                  img('objects', face, '') +
                  '<div><small>' +
                  label +
                  '</small><b>' +
                  name +
                  '</b></div></div>' +
                  list([a, b], ([task, check, page, id]) =>
                    go(
                      icon(check(s) ? 'check' : 'right') + task,
                      page,
                      id,
                      'subgoal' + (check(s) ? ' mint' : '')
                    )
                  ) +
                  (ok ? '<small>' + line + '</small>' : '') +
                  '</div>'
                );
              }) +
              '</div>' +
              '<small class="centered">Liczą się także wcześniejsze wyniki. Postęp zostaje po prestiżu.</small>',
            true
          );
        }
        case 'studio':
          return title(
            'Studio basowe Antka',
            'music',
            back('Klasa 3 · ZST', 'school') + '<div id="studioRoot"></div>',
            true
          );
        case 'school': {
          const roster = [
            'Szef ostatniej ławki',
            'Automatyzuje zarobki',
            'Programista i basista',
            'Kserko z Południa',
            'Szynek · mistrz combo',
          ];
          return title(
            'ZST w Radomiu',
            'code',
            '<img class="cover" src="' +
              W.url('assets/cover.webp') +
              '" alt="Ekipa na kanapie w szkole">' +
              projectLink() +
              head('Technik programista', '<b class="gold">Klasa 3</b>') +
              '<div class="roll">' +
              list(W.crew, (who, i) =>
                go(
                  img('objects', W.avatar(who, l[who], s.ks.mode), '') +
                    '<span><b>' +
                    W.items[who].name +
                    '</b><small>' +
                    roster[i] +
                    '</small></span>',
                  'item',
                  who,
                  'roll-person'
                )
              ) +
              '</div>' +
              go(
                img('objects', W.guestAvatar(s.guest.visits - (s.guest.boost ? 1 : 0)), '') +
                  '<span>Wojtyła · gość z 1. klasy<small>' +
                  (!s.guest.left
                    ? 'Online · wybierz prezent'
                    : s.guest.boost
                      ? 'Pozostało ' + s.guest.boost + ' klików ×2'
                      : 'Do wizyty · ' + s.guest.left + ' klików') +
                  '</small></span>' +
                  icon('right'),
                'visit',
                0,
                'card-unlock'
              ) +
              '<div class="btns">' +
              go(icon('code') + ' Kod Antka', 'rules', 5) +
              go(icon('music') + ' Studio basowe', 'studio') +
              '</div>' +
              '<small class="centered">Gra ekipy. Szkolne historie i dialogi powstały dla żartu.</small>'
          );
        }
        case 'visit': {
          const v = s.guest,
            ready = v.left === 0;
          const ix = ready ? v.visits : Math.max(0, v.visits - 1);
          const [name, first, answer] = W.visits[ix % W.visits.length];
          let html =
            back('Klasa 3 · ZST', 'school') +
            '<div class="person">' +
            img('objects', W.guestAvatar(ix), '') +
            '<div><b class="' +
            (ready ? 'mint' : 'gold') +
            '">' +
            (ready ? 'Wojtyła jest online!' : 'Gość z pierwszej klasy') +
            '</b><p>Wojtyła odszedł w pierwszej klasie. My jesteśmy już w trzeciej, a on czasem wpada na grupę.</p></div></div>';
          if (ready) {
            html +=
              head(name) +
              '<div class="bubble">' +
              img('objects', W.guestAvatar(ix), '') +
              '<div><b>Wojtyła</b>' +
              first +
              '</div></div>' +
              '<div class="bubble mine">' +
              img('objects', 0, '') +
              '<div><b>Wojdat</b>' +
              answer +
              '</div></div>' +
              head('Wybierz jeden prezent') +
              act('Paczka z 1. klasy ' + money(g.visitPrize()), 'visit', 0) +
              act(icon('bolt') + ' Stary kod · 33 kliki ×2', 'visit', 1, 'secondary') +
              '<small>Podwójne kliki łączą się z combo, mocą ekipy i kopiami Kserka. Prezent poczeka, nawet jeśli zamkniesz grę.</small>';
          } else {
            if (v.boost) html += point('Stary kod · kliki ×2', v.boost + ' / 33') + bar(v.boost, 33);
            html +=
              point('Do kolejnej wizyty', v.left + ' klików') +
              point('Odebrane prezenty', v.visits) +
              '<p>Pierwsza wizyta po 113 kliknięciach Wojdata. Przy następnych odliczamy od 267 do 467 klików. Naciśnij W, żeby sprawdzić, kiedy wpadnie.</p>';
          }
          if (v.visits)
            html +=
              head('Archiwum czatu', '<b class="gold">' + Math.min(v.visits, 4) + ' / 4</b>') +
              list(
                W.visits.slice(0, v.visits),
                ([topic, line, reply], i) =>
                  '<details><summary>' +
                  topic +
                  '</summary><div class="person">' +
                  img('objects', W.guestAvatar(i), '') +
                  '<p>„' +
                  line +
                  '”</p></div><p>Wojdat odpowiada „' +
                  reply +
                  '”</p></details>'
              );
          html += go(icon('grid') + ' Szyfr Wojtyły', 'rules', 3, 'secondary');
          return title('Wojtyła', 'chat', html);
        }
        case 'aura': {
          const a = s.aura;
          const active = g.boosted(now) || a.hits;
          const line = g.boosted(now)
            ? 'Mewing MAX · ' + time(a.until - now)
            : a.hits
              ? 'Krytyki do wykorzystania: ' + a.hits
              : 'Energia · ' + a.charge + ' / 67';
          return title(
            'Moc ekipy',
            'bolt',
            head(line) +
              bar(a.charge, 67) +
              '<p>Co 67 kliknięć wybierz jedną moc. Nic nie przepada, jeśli poczekasz z wyborem. Możesz też użyć klawiszy 1–5 w głównym widoku.</p>' +
              '<div class="stack">' +
              list(W.powers, ([name, bio], i) => {
                const who = W.crew[i],
                  unlocked = !i || l[who] > 0;
                const hint =
                  i === 3 && s.ks.copies === 67
                    ? 'Masz już 67 kopii'
                    : !unlocked
                      ? 'Najpierw kup poziom tej postaci'
                      : active
                        ? 'Moc jest w użyciu'
                        : a.charge < 67
                          ? 'Brakuje ' + (67 - a.charge) + ' klików'
                          : 'Aktywuj • ' + (i + 1);
                return act(
                  img('objects', W.avatar(who, l[who], s.ks.mode), '') +
                    '<span><small>' +
                    W.items[who].name +
                    '</small><b>' +
                    name +
                    '</b><p>' +
                    bio +
                    (i === 1 && unlocked ? ' Teraz +' + fmt(e.rate * 45) + ' monet.' : '') +
                    '</p><strong>' +
                    hint +
                    '</strong></span>',
                  'cast',
                  i,
                  'superpower',
                  !g.canCast(now, i)
                );
              }) +
              '</div>'
          );
        }
        case 'chat': {
          const [name, gen, woj, a, b, ra, rb] = W.chats[id];
          const chosen = s.replies[id];
          const message = (who, line) =>
            '<div class="bubble ' +
            (who === 0 ? 'mine' : '') +
            '">' +
            img('objects', W.avatar(who, l[who], s.ks.mode), '') +
            '<div><b>' +
            W.items[who].name +
            '</b>' +
            line +
            '</div></div>';
          const next = s.replies.findIndex((v, i) => !v && i <= s.best);
          const heading =
            '<div class="chapter">' +
            (id
              ? go(icon('left') + '<span class="sr">Poprzednia rozmowa</span>', 'chat', id - 1, 'square')
              : '<span></span>') +
            '<div><small>Forma ' +
            id +
            ' / ' +
            W.MAX_FORM +
            '</small><h3>' +
            name +
            '</h3></div>' +
            (id < s.best
              ? go(icon('right') + '<span class="sr">Następna rozmowa</span>', 'chat', id + 1, 'square')
              : '<span></span>') +
            '</div>';
          const [first, second] = W.speakers[id];
          const bubbles =
            message(first, gen) +
            message(second, woj) +
            (chosen
              ? message(0, chosen === 1 ? a : b) +
                message(chosen === 1 ? first : second, chosen === 1 ? ra : rb) +
                message(9, W.ksChat[id][s.ks.mode])
              : '');
          const responses = chosen
            ? '<div class="centered mint">Odpowiedziano · +1% do premii z albumu</div>' +
              (next >= 0
                ? go('Kolejna nieprzeczytana', 'chat', next)
                : id === W.MAX_FORM
                  ? go('Przymierz strój mistrza czatu', 'form', 17)
                  : '<p class="centered">Nowa rozmowa po kolejnej przemianie.</p>')
            : head('Odpowiedz jako Wojdat', '<small>Premia +1%</small>') +
              '<div class="stack">' +
              act(a, 'reply', 1, 'response') +
              act(b, 'reply', 2, 'response') +
              '</div>';
          return title(
            'Czat ekipy',
            'chat',
            heading +
              bubbles +
              responses +
              '<small class="centered">Rozmowy z odpowiedzią · ' +
              m.chats +
              ' / 17</small>'
          );
        }
        case 'album': {
          let html =
            '<div class="subnav">' +
            list(albumTabs, (label, i) => go(label, 'album', i, i === id ? 'active' : '')) +
            '</div>';
          if (id === 0) {
            html +=
              go(icon('card') + ' Zrób mema z Wojdatem', 'meme', s.skin < 0 ? l[0] : s.skin, 'secondary') +
              head('Ewolucje Wojdata', '<b class="gold">' + (s.best + 1) + ' / ' + W.forms.length + '</b>') +
              '<p>Wybierz odblokowany wygląd. Moc zależy od kupionej formy. Każdy nowy awans ponownie włącza aktualny wygląd.</p>' +
              '<div class="gallery">' +
              list(W.forms, (f, i) => {
                const active = i === (s.skin < 0 ? l[0] : s.skin);
                return i <= s.best
                  ? go(
                      img('forms', i, '', true) +
                        '<span><small>Forma ' +
                        i +
                        '</small>' +
                        f.name +
                        '</span>' +
                        (active ? '<b>' + icon('check') + '</b>' : ''),
                      'form',
                      i,
                      'polaroid' + (active ? ' active' : '')
                    )
                  : '<div class="polaroid locked"><div>' +
                      icon('lock') +
                      '</div><span><small>Forma ' +
                      i +
                      '</small>' +
                      (i === s.best + 1 ? f.name : '???') +
                      '</span></div>';
              }) +
              '</div>';
          }
          if (id === 0 && s.best === W.MAX_FORM)
            html += go(icon('cup') + ' Twój dyplom', 'diploma', 0, 'primary');
          if (id === 0)
            html +=
              head('Sekretne stroje', '<b class="gold">' + m.skins + ' / ' + W.secrets.length + '</b>') +
              projectLink() +
              '<div class="gallery">' +
              list(W.secrets, (f) =>
                f.open(s)
                  ? go(
                      img('forms', f.id, '', true) +
                        '<span>' +
                        f.name +
                        '</span>' +
                        (s.skin === f.id ? '<b>' + icon('check') + '</b>' : ''),
                      'form',
                      f.id,
                      'polaroid' + (s.skin === f.id ? ' active' : '')
                    )
                  : '<div class="polaroid locked"><div>' +
                    icon('lock') +
                    '</div><span>' +
                    f.name +
                    '<small>' +
                    f.place +
                    '</small></span></div>'
              ) +
              '</div>';
          if (id === 0 && s.ks.best)
            html +=
              head('Kserko z Południa') +
              '<p>Kliknij scenę, żeby zrobić mema z Ksawerym.</p><div class="postcards">' +
              list(W.moods, (name, i) =>
                go(img('objects', 20 + i, '', true) + '<span>' + name + '</span>', 'meme', 101 + i, 'polaroid')
              ) +
              '</div>';
          if (id === 0)
            html +=
              head('Antek po lekcjach') +
              '<div class="postcards">' +
              go(img('objects', 22, '', true) + '<span>Antek w pracowni</span>', 'meme', 103, 'polaroid') +
              (s.records[5] >= W.games[5].goal
                ? go(img('objects', 23, '', true) + '<span>Antek na basie</span>', 'meme', 104, 'polaroid')
                : go(
                    '<div>' +
                      icon('lock') +
                      '</div><span>Antek na basie<small>Zdobądź 800 pkt w Kodzie Antka</small></span>',
                    'rules',
                    5,
                    'polaroid locked'
                  )) +
              '</div>';
          if (id === 0 && s.aura.uses[4])
            html += go(
              img('objects', 27, '') +
                '<span>Szynek nocą<small>Zrób mema z Szymonem</small></span>' +
                icon('right'),
              'meme',
              105,
              'card-unlock'
            );
          if (id === 1)
            html +=
              head('Odznaki', '<b class="gold">' + g.totalBadges + ' / ' + W.badges.length + '</b>') +
              '<p>Każda odznaka na stałe dodaje 1% do premii z albumu.</p><div class="badges">' +
              list(
                W.badges,
                ([key, n, name, ic], i) =>
                  '<div class="achievement ' +
                  (g.badges[i] ? 'owned' : '') +
                  '">' +
                  thumb(ic) +
                  '<div><b>' +
                  name +
                  '</b><small>' +
                  W.metrics[key] +
                  ' · ' +
                  fmt(Math.min(m[key], n), true) +
                  ' / ' +
                  fmt(n, true) +
                  '</small></div></div>'
              ) +
              '</div>';
          if (id === 2)
            html +=
              head('Naklejki z wypraw', '<b class="gold">' + m.stickers + ' / ' + W.stickers.length + '</b>') +
              '<p>Pety wracają z unikalnymi naklejkami. Każda dodaje 2% do premii z albumu.</p><div class="stickers">' +
              list(
                W.stickers,
                ([label, ic], i) =>
                  '<div class="sticker ' +
                  (s.stickers.includes(i) ? 'owned' : '') +
                  '">' +
                  icon(s.stickers.includes(i) ? ic : 'lock') +
                  '<b>' +
                  (s.stickers.includes(i) ? label : '???') +
                  '</b></div>'
              ) +
              '</div>' +
              go('Wyprawy petów', 'trip');
          if (id === 3)
            html +=
              head('Pamiątki z minigier', '<b class="gold">' + m.cards + ' / ' + W.games.length + '</b>') +
              '<p>Osiągnij próg punktowy, żeby zdobyć pocztówkę i 3% do premii z albumu.</p><div class="postcards">' +
              list(W.games, (p, i) =>
                s.records[i] >= p.goal
                  ? go(postcard(i) + '<span>' + p.caption + '</span>', 'postcard', i, 'polaroid')
                  : go(
                      '<div>' +
                        icon('lock') +
                        '</div><span>' +
                        p.name +
                        '<small>' +
                        p.goal +
                        ' pkt</small></span>',
                      'rules',
                      i,
                      'polaroid locked'
                    )
              ) +
              '</div>';
          return title('Album', 'book', html, true);
        }
        case 'form': {
          const f = W.costume(id);
          const available = [...W.forms, ...W.secrets].filter((x) => W.wearable(s, x.id));
          const ix = available.indexOf(f);
          return title(
            id <= W.MAX_FORM ? 'Forma ' + id + ' / ' + W.MAX_FORM : 'Sekretny strój',
            'star',
            back('Album', 'album') +
              '<div class="focus-image">' +
              img('forms', id, f.name) +
              '</div>' +
              head(f.name, id <= W.MAX_FORM ? '<small>' + f.place + '</small>' : '') +
              '<p>' +
              f.line +
              '</p><div class="btns">' +
              (ix > 0 ? go(icon('left') + ' Wstecz', 'form', available[ix - 1].id) : '') +
              act('Załóż', 'wear', id) +
              (ix < available.length - 1 ? go('Dalej ' + icon('right'), 'form', available[ix + 1].id) : '') +
              '</div>' +
              '<div class="btns">' +
              go(icon('card') + ' Zrób mema', 'meme', id, 'secondary') +
              (id <= W.MAX_FORM ? go('Rozmowa ekipy', 'chat', id, 'secondary') : '') +
              '</div>'
          );
        }
        case 'meme': {
          return title(
            'Studio memów',
            'card',
            back('Album', 'album') +
              '<div class="meme-studio" id="memeStudio"><canvas width="960" height="960" role="img" aria-label="Podgląd mema"></canvas>' +
              '<div class="stack">' +
              head(W.memeSubject(id).name) +
              '<label class="rename">Tekst na górze<input type="text" maxlength="60" autocomplete="off"></label>' +
              '<label class="rename">Tekst na dole<input type="text" maxlength="60" autocomplete="off"></label>' +
              '<div class="btns"><button class="secondary" data-meme="shuffle">Losuj tekst</button><button class="secondary" data-meme="style">Styl klasyczny</button></div>' +
              '<button class="primary" data-meme="download" disabled>' +
              icon('save') +
              ' Pobierz PNG</button>' +
              '<p class="save-help" hidden>Przeglądarka zablokowała eksport. Skorzystaj z gry na GitHub Pages lub z jednoplikowego HTML. Możesz też zrobić zrzut podglądu.</p>' +
              '<small>Napisy zostają tylko w tym oknie. Inny obraz wybierzesz w albumie, otwierając odblokowaną formę.</small></div></div>',
            true
          );
        }
        case 'postcard': {
          const p = W.games[id];
          return title(
            p.caption,
            'card',
            back('Pocztówki', 'album', 3) +
              '<div class="focus-image">' +
              postcard(id, p.caption) +
              '</div><p>' +
              p.line +
              '</p>' +
              (id === 5 ? go(icon('card') + ' Zrób mema', 'meme', 104) : '') +
              go('Zagraj jeszcze raz', 'rules', id)
          );
        }
        case 'item': {
          const it = W.items[id],
            pet = id >= 3 && id <= 5;
          if (id === 9) {
            const k = s.ks,
              level = s.l[id],
              contribution = W.base(id, level);
            const titleText = level ? 'Poziom ' + level : 'Dołącz do ekipy';
            return title(
              'Kserko z Południa',
              'moon',
              head('Ksawery', '<small>' + titleText + '</small>') +
                '<div class="moods">' +
                list(W.moods, (name, i) => {
                  const current = level && i === k.mode;
                  return act(
                    img('objects', 20 + i, '') +
                      '<strong>' +
                      name +
                      '</strong>' +
                      '<small>' +
                      (current ? 'Aktywny' : level ? (i ? 'Obudź' : 'Uśpij') : i ? '+12 / klik' : '+6 / sek.') +
                      '</small>',
                    'mood',
                    i,
                    'mood-option' + (current ? ' selected' : ''),
                    !level || current
                  );
                }) +
                '</div>' +
                (level
                  ? head(
                      'Kopie do użycia',
                      '<b class="gold" id="ksCopies">' + k.copies + ' / ' + (k.copies > 30 ? 67 : 30) + '</b>'
                    ) +
                    '<div class="bar"><span id="ksMeter" style="width:' +
                    (k.copies * 100) / (k.copies > 30 ? 67 : 30) +
                    '%"></span></div>'
                  : '') +
                '<p>Śpioszek daje monety co sekundę i ładuje 1 kopię co 2 sekundy, do 30. Działa też przy zamkniętej grze.</p>' +
                '<p>Gniewek wzmacnia kliki. Każda kopia dodatkowo podwaja jedno kliknięcie. Moc Turbo Ksero daje zapas 67 kopii.</p>' +
                (level
                  ? point(
                      'Bazowy wkład',
                      k.mode ? '+' + fmt(2 * contribution) + ' / klik' : '+' + fmt(contribution) + ' / sek.'
                    ) +
                    '<p>Przełączaj tryb tutaj, na scenie lub klawiszem K. Co 10 poziomów obie premie rosną o dodatkowe 50%.</p>'
                  : '') +
                (level < W.limits[id]
                  ? act((level ? 'Kup 1 poziom ' : 'Dołącz do ekipy ') + money(W.price(id, level)), 'one', id)
                  : '') +
                (k.best ? go(icon('card') + ' Zrób mema z Ksawerym', 'meme', 101 + k.mode) : '') +
                go('Ekspres na Południe', 'rules', 4, 'subtle')
            );
          }
          let html =
            '<div class="person">' +
            img('objects', W.avatar(id, l[id]), it.name) +
            '<div><strong>' +
            it.name +
            '</strong><p>„' +
            it.line +
            '”</p></div></div><p>' +
            it.bio +
            '</p>';
          html += point(id ? 'Poziom' : 'Forma', l[id] + ' / ' + W.limits[id]);
          if (id === 0) {
            html +=
              point('Teraz', W.forms[l[0]].name) +
              (l[0] < W.MAX_FORM ? point('Kolejny awans', W.forms[l[0] + 1].name) : '') +
              '<p>Każda forma mnoży bazową moc całej ekipy i petów przez 1,7. Wyniki zaokrąglamy do pełnych monet.</p>' +
              go('Zobacz album', 'album');
          } else if (id <= 5) {
            html +=
              point(
                'Bazowy wkład',
                '+' + fmt(W.base(id, l[id])) + (it.type === 'tap' ? ' / klik' : ' / sek.')
              ) + '<p>Co 10 poziomów cały wkład tej karty rośnie o dodatkowe 50%.</p>';
          }
          if (id === 1 || id === 2)
            html +=
              '<p>Nowe portrety odblokujesz na poziomach 10, 25 i 50.</p>' +
              '<div class="faces">' +
              list(
                [0, 10, 25, 50],
                (level) =>
                  '<div class="' +
                  (l[id] >= level ? '' : 'unknown') +
                  '">' +
                  img('objects', W.avatar(id, level), '') +
                  '<small>Poz. ' +
                  level +
                  '</small></div>'
              ) +
              '</div>';
          if (id === 10)
            html +=
              point('Twoje combo', '×' + W.comboText(e.combo)) +
              '<p>Klawisz 5 przy pełnej aurze daje 20 sekund combo. Użyj go przed końcem serii, aby ją przedłużyć. Na poziomie 10 zmienisz portret Szynka.</p>' +
              go(icon('moon') + ' Nocny spacer', 'rules', 6) +
              (s.aura.uses[4]
                ? go(icon('card') + ' Zrób mema z Szymonem', 'meme', 105)
                : '<small>Użyj mocy Szymona, żeby odblokować nocne zdjęcie w albumie.</small>');
          if (id === 2)
            html +=
              '<div class="btns">' +
              go(icon('code') + ' Kod Antka', 'rules', 5) +
              go(icon('music') + ' Studio basowe', 'studio') +
              '</div>';
          if (pet && l[id] > 0)
            html +=
              '<div class="btns">' +
              act(id === s.pet ? 'Odłącz' : 'Wybierz towarzysza', 'equip', id === s.pet ? -1 : id) +
              go('Wyprawy', 'trip') +
              '</div>';
          if (l[id] < W.limits[id])
            html += act('Kup 1 poziom ' + money(W.price(id, l[id])), 'one', id, 'secondary');
          return title('Szczegóły', 'help', html);
        }
        case 'trip': {
          let html =
            '<p>Wybierz jednego towarzysza. Każdy kupiony pet zarabia nawet podczas wyprawy. Dodatkowy bonus daje tylko wybrany pet.</p><div class="companions">' +
            list(W.items.slice(3, 6), (it) => {
              const i = it.id;
              const label =
                img('objects', i, '') +
                '<span><b>' +
                it.name +
                '</b><small>' +
                W.petPerks[i - 3] +
                '</small></span>';
              return l[i]
                ? act(
                    label + (s.pet === i ? icon('check') : ''),
                    'equip',
                    i,
                    'pet-option' + (s.pet === i ? ' active' : '')
                  )
                : act(label + icon('lock'), 'shop-pets', i, 'pet-option locked');
            }) +
            '</div>';
          if (s.trip) {
            const tr = s.trip;
            html +=
              '<div class="block">' +
              head(W.trips[tr.id][0], money(tr.amount)) +
              '<p>' +
              W.items[tr.pet].name +
              ' wróci z łupem. Zmiana towarzysza nie przerywa wyprawy.</p>' +
              '<button class="primary" data-action="collect" id="collect" ' +
              (tr.end > now ? 'disabled' : '') +
              '>' +
              (tr.end > now ? time(tr.end - now) : 'Odbierz łup') +
              '</button></div>';
          } else if (s.pet >= 3) {
            html +=
              head('Wyślij na wyprawę') +
              '<div class="stack">' +
              list(W.trips, ([name, duration, n, ic], i) =>
                act(
                  thumb(ic) +
                    '<span><b>' +
                    name +
                    '</b><small>' +
                    time(duration * 1000) +
                    ' · Naklejki +' +
                    Math.min(n, 12 - m.stickers) +
                    '</small></span>' +
                    money(g.tripPrize(i)),
                  'send',
                  i,
                  'trip-option'
                )
              ) +
              '</div>';
          } else html += act('Przejdź do petów', 'shop-pets');
          return title(
            'Wyprawy petów',
            'paw',
            html + go('Album naklejek · ' + m.stickers + '/12', 'album', 2, 'subtle')
          );
        }
        case 'loot': {
          const loot = app.loot;
          return title(
            'Pet wrócił!',
            'bag',
            art('<h3>Łup z wyprawy</h3>' + money(loot.amount), 'coin') +
              (loot.loot.length
                ? '<div class="stickers">' +
                  list(
                    loot.loot,
                    (i) =>
                      '<div class="sticker owned">' +
                      icon(W.stickers[i][1]) +
                      '<b>' +
                      W.stickers[i][0] +
                      '</b></div>'
                  ) +
                  '</div>'
                : '<p>Masz już wszystkie naklejki.</p>') +
              '<div class="btns">' +
              go('Kolejna wyprawa', 'trip', 0, 'primary') +
              go('Naklejki', 'album', 2) +
              '</div>'
          );
        }
        case 'missions': {
          const q = g.mission(),
            tasks = W.dailyList(s);
          const block = (q, button, claim) =>
            '<div class="block">' +
            head(
              q.label,
              '<small>' + fmt(Math.min(q.target, q.current), true) + ' / ' + fmt(q.target, true) + '</small>'
            ) +
            bar(q.current, q.target) +
            '<div class="row spread">' +
            money(claim) +
            button +
            '</div></div>';
          return title(
            'Misje',
            'cup',
            head('Misja #' + (s.mission + 1)) +
              block(q, act('Odbierz', 'claim', 0, 'primary', !q.ready), q.reward) +
              projectLink() +
              head('Zadania dnia', '<small id="midnight"></small>') +
              '<p>Odbierz wszystkie trzy nagrody. Ostatnia będzie podwójna. Zadania zmieniają się o lokalnej północy.</p>' +
              list(tasks, (v, i) =>
                block(
                  v,
                  act(v.claimed ? 'Odebrane' : 'Odbierz', 'daily', i, 'primary', !v.ready),
                  g.dailyPrize() * (!v.claimed && tasks.filter((x) => x.claimed).length === 2 ? 2 : 1)
                )
              )
          );
        }
        case 'trials': {
          const r = s.term,
            playing = s.resets > 0;
          const [duration, clicks, clean] = W.trialResults(s, now);
          const info = [
            'Czas · <span id="trialTime">' + time(duration) + '</span>',
            'Kliknięcia · ' + fmt(clicks) + ' / 67',
            clean ? 'Tylko ekipa' : 'Kupiono peta lub gadżet',
          ];
          return title(
            'Próby ekipy',
            'cup',
            back(id ? 'Ustawienia' : 'Prestiż', id ? 'settings' : 'prestige') +
              '<p>Od drugiego semestru każda próba startuje automatycznie. Wyniki liczymy przy zakupie formy 8. Możesz ukończyć kilka prób naraz. Nagrodami są stałe motywy wyglądu gry.</p>' +
              (playing
                ? head(
                    'Semestr ' + (s.resets + 1),
                    '<small>' +
                      (r.last ? 'Wynik przy formie 8' : r.start ? 'W trakcie' : 'Przed startem') +
                      '</small>'
                  )
                : '') +
              list(W.trials, ([theme, name, line], i) => {
                const won = W.hasTheme(s, i + 1);
                return (
                  '<div class="block trial">' +
                  head(name, img('objects', W.avatar(i, l[i]), '')) +
                  '<p>' +
                  line +
                  '</p>' +
                  (playing ? '<b class="mint">' + info[i] + '</b>' : '') +
                  act(
                    '<span class="swatch s' +
                      (i + 1) +
                      '"></span>' +
                      theme +
                      icon(s.theme === i + 1 ? 'check' : won ? 'right' : 'lock'),
                    'theme',
                    i + 1,
                    'secondary',
                    !won || s.theme === i + 1
                  ) +
                  '</div>'
                );
              }) +
              act(
                '<span class="swatch s0"></span>Motyw klasyczny' + (s.theme === 0 ? icon('check') : ''),
                'theme',
                0,
                'secondary',
                s.theme === 0
              ) +
              (r.fastest
                ? point('Najszybszy awans', time(r.fastest)) + point('Najmniej klików', fmt(r.fewest))
                : '')
          );
        }
        case 'prestige': {
          const earned = W.prestige(s),
            left = W.starsLeft(s);
          return title(
            'Prestiż',
            'crown',
            art(
              '<h3>Semestr ' +
                (s.resets + 1) +
                '</h3><p>Zdobyte gwiazdki: ' +
                s.stars +
                ' · stała premia +' +
                5 * s.stars +
                '%</p>',
              'crown'
            ) +
              '<p>Od 8. formy możesz zacząć nowy semestr. Każda zdobyta gwiazdka daje +5% do klików i dochodu, nawet po wydaniu na talenty. Im wyższa forma, tym więcej gwiazdek.</p>' +
              '<div class="block">' +
              head(
                'Forma ' + l[0] + ' / ' + W.MAX_FORM,
                '<b class="gold">' + (earned ? '+' + earned + ' ' + icon('star') : 'Od 8. formy') + '</b>'
              ) +
              bar(l[0], earned ? W.MAX_FORM : 8) +
              (earned
                ? go('Nowy semestr', 'confirm-prestige', 0, 'primary')
                : '<small>Do odblokowania: ' + (8 - l[0]) + '</small>') +
              '</div>' +
              go(
                icon('cup') +
                  ' Próby ekipy · ' +
                  W.trials.filter((_, i) => W.hasTheme(s, i + 1)).length +
                  ' / 3',
                'trials'
              ) +
              head('Stałe talenty', '<b class="gold row">' + icon('star') + ' ' + left + ' do wydania</b>') +
              '<div class="stack">' +
              list(W.talents, ([name, ic, sub, max], i) => {
                const n = s.talents[i],
                  cost = n + 1;
                return (
                  '<div class="talent">' +
                  thumb(ic) +
                  '<div><b>' +
                  name +
                  ' · ' +
                  n +
                  '/' +
                  max +
                  '</b><small>' +
                  (i === 5
                    ? 'Start z ' +
                      fmt(W.startMoney[n]) +
                      ' monetami' +
                      (n < max ? ' → ' + fmt(W.startMoney[n + 1]) : '')
                    : sub) +
                  '</small></div>' +
                  act(
                    n === max ? 'Max' : icon('star') + cost,
                    'talent',
                    i,
                    'secondary',
                    n >= max || cost > left
                  ) +
                  '</div>'
                );
              }) +
              '</div>'
          );
        }
        case 'confirm-prestige':
          return title(
            'Nowy semestr',
            'crown',
            art(
              '<h3>Otrzymasz ' +
                W.prestige(s) +
                ' gwiazdek</h3><p>Na start dostaniesz ' +
                fmt(W.startMoney[s.talents[5]]) +
                ' monet.</p>',
              'star'
            ) +
              '<p>Stracisz obecne monety, ładunek aury, zapas kopii i poziomy ekipy, petów oraz gadżetów. Wojdat wróci do ławki w formie 0.</p>' +
              '<p>Zostają talenty, odblokowane wyglądy, odznaki, naklejki, rekordy, misje i trwająca wyprawa.</p>' +
              '<div class="btns">' +
              go('Wróć', 'prestige') +
              act('Zacznij nowy semestr', 'prestige') +
              '</div>'
          );
        case 'duel':
          return title(
            'Pojedynek na aurę',
            'bolt',
            back('Minigry', 'arcade') +
              '<div class="person">' +
              img('objects', 16, '') +
              '<div><h3>Kto pierwszy?</h3><p>Trzy punkty dają zwycięstwo. Kliknij portret przed startem, żeby wybrać postać.</p></div></div>' +
              '<p>Zgłoś gotowość. Gdy zobaczysz „TERAZ!”, naciśnij swój przycisk. Falstart daje punkt rywalowi. Możecie grać na jednym ekranie dotykowym lub klawiszami A oraz L.</p>' +
              point('Najlepszy refleks', s.reaction ? s.reaction + ' ms' : '—') +
              '<p>W pojedynku solo sterujesz lewą stroną i grasz o monety. Tryb dla dwóch osób to rozgrywka towarzyska.</p>' +
              '<div class="btns">' +
              act('Gram solo', 'duel', 1) +
              act('Dwie osoby', 'duel', 0, 'secondary') +
              '</div>'
          );
        case 'match':
          return title(
            'Pojedynek na aurę',
            'bolt',
            '<div id="duelRoot"></div>' + back('Wróć do trybów', 'duel')
          );
        case 'join': {
          return title(
            'Wyzwanie ekipy',
            'people',
            back('Minigry', 'arcade') +
              '<p>Wklej kod lub link od znajomego. Dostaniesz identyczny układ do rozegrania we własnym tempie.</p>' +
              '<label class="rename">Kod lub link<input id="challengeCode" type="text" spellcheck="false" maxlength="2048" placeholder="W1-…" autocomplete="off"></label>' +
              act('Sprawdź wyzwanie', 'join') +
              '<p>Żeby stworzyć własne wyzwanie, ukończ jedną z siedmiu minigier i wybierz „Rzuć wyzwanie”.</p>'
          );
        }
        case 'invitation': {
          const c = app.invite,
            p = W.games[c.id];
          return title(
            'Wyzwanie ekipy',
            'people',
            back('Minigry', 'arcade') +
              art(
                '<h3>' +
                  p.name +
                  '</h3><div class="record">' +
                  c.score +
                  ' pkt</div><small>Wynik znajomego</small>',
                p.icon
              ) +
              '<p>' +
              p.rules +
              '</p>' +
              point('Twój rekord', s.records[c.id] + ' pkt') +
              point('Maksymalny wynik', p.max + ' pkt') +
              act(c.score === p.max ? 'Wyrównaj rekord' : 'Podejmij wyzwanie', 'accept', c.id) +
              go('Mam inny kod', 'join', 0, 'subtle')
          );
        }
        case 'share': {
          const p = W.games[id],
            code = W.encodeChallenge(id, result.seed, result.score);
          const url = W.challengeURL(location.href, code);
          return title(
            'Rzuć wyzwanie',
            'people',
            back('Wynik', 'result', id) +
              art('<h3>' + p.name + '</h3><div class="record">' + result.score + ' pkt</div>', p.icon) +
              '<p>Przekaż znajomym ' +
              (url ? 'link lub ' : '') +
              'kod. Zagrają na takiej samej planszy. Zaproszenie zawiera tylko tryb, układ i wynik.</p>' +
              (url
                ? '<label class="rename">Link do gry<input id="shareLink" readonly></label>' +
                  act(icon('copy') + ' Kopiuj link', 'copy', 1)
                : '') +
              '<label class="rename">Kod wyzwania<input id="shareCode" readonly value="' +
              code +
              '"></label>' +
              act(icon('copy') + ' Kopiuj kod', 'copy', 0, url ? 'secondary' : 'primary') +
              '<small>Kod można wkleić w zakładce Minigry → Wpisz kod. Gra niczego sama nie wysyła.</small>'
          );
        }
        case 'arcade':
          return title(
            'Minigry',
            'pad',
            go(
              img('objects', 16, '') +
                '<span>Pojedynek na aurę<small>Solo lub 2 osoby na jednym ekranie</small></span>' +
                icon('right'),
              'duel',
              0,
              'card-unlock duel-link'
            ) +
              '<div class="row spread challenge-head"><h3>Graj o pocztówki</h3>' +
              go(icon('people') + ' Wpisz kod', 'join', 0, 'subtle') +
              '</div>' +
              (app.invite
                ? go(
                    'Wyzwanie · ' + W.games[app.invite.id].name + ' · ' + app.invite.score + ' pkt',
                    'invitation'
                  )
                : '') +
              '<div class="arcade-menu">' +
              list(W.games, (p, i) =>
                go(
                  '<span class="mini-art game' +
                    i +
                    '">' +
                    (i === 4
                      ? img('objects', 18, '') + img('objects', 19, '')
                      : i === 5
                        ? img('objects', 24, '') + icon('code')
                        : i === 6
                          ? img('objects', 27, '')
                          : icon(p.icon)) +
                    '</span><b>' +
                    p.name +
                    '</b><small>' +
                    p.tag +
                    ' · Rekord ' +
                    s.records[i] +
                    '</small>' +
                    '<span class="' +
                    (s.records[i] >= p.goal ? 'mint' : 'gold') +
                    '">' +
                    (s.records[i] >= p.goal
                      ? icon('check') + ' Pocztówka zdobyta'
                      : icon('card') + ' ' + p.goal + ' pkt') +
                    '</span>',
                  'rules',
                  i,
                  'game-card' + (i === 6 ? ' walk-card' : '')
                )
              ) +
              '</div>',
            true
          );
        case 'rules': {
          const p = W.games[id];
          return title(
            p.name,
            p.icon,
            back('Minigry', 'arcade') +
              art('<h3>' + p.tag + '</h3><p>' + p.rules + '</p>', p.icon) +
              point('Twój rekord', s.records[id] + ' pkt') +
              point('Pocztówka', p.goal + ' pkt') +
              point('Maksymalny wynik', p.max + ' pkt') +
              act('Zagraj', 'start', id)
          );
        }
        case 'play':
          return title(
            W.games[id].name,
            W.games[id].icon,
            (app.rival ? '<b class="mint centered">Wyzwanie · ' + app.rival.score + ' pkt</b>' : '') +
              '<div id="arcadeRoot"></div>' +
              back('Przerwij grę i wróć', 'arcade')
          );
        case 'result': {
          const p = W.games[id];
          return title(
            'Wynik',
            'cup',
            art(
              '<h3>' +
                p.name +
                '</h3><div class="record">' +
                result.score +
                ' pkt</div><p>' +
                (result.score > result.previous ? 'Nowy rekord!' : 'Twój rekord: ' + s.records[id] + ' pkt') +
                '</p>',
              'cup'
            ) +
              (result.rival
                ? point(
                    result.score > result.rival.score
                      ? 'Wygrywasz!'
                      : result.score < result.rival.score
                        ? 'Wygrywa znajomy'
                        : 'Remis!',
                    result.score + ' : ' + result.rival.score
                  )
                : '') +
              point('Nagroda', money(result.amount)) +
              (result.card
                ? go(
                    postcard(id) + '<span>Nowa pocztówka!<small>' + p.caption + '</small></span>',
                    'postcard',
                    id,
                    'card-unlock'
                  )
                : '<p>' +
                  (s.records[id] >= p.goal
                    ? 'Pocztówka jest już w albumie.'
                    : 'Zdobądź ' + p.goal + ' pkt, żeby odblokować pocztówkę.') +
                  '</p>') +
              go(icon('people') + ' Rzuć wyzwanie', 'share', id) +
              '<div class="btns">' +
              (result.rival ? act('Rewanż', 'retry', id) : act('Jeszcze raz', 'start', id)) +
              go('Inne gry', 'arcade') +
              '</div>' +
              projectLink()
          );
        }
        case 'diploma':
          return title(
            'Dyplom gigachada',
            'cup',
            '<div class="diploma">' +
              img('objects', 17, '') +
              '<small>ZST RADOM · PROGRAMIŚCI · KLASA 3</small><h3>Dyplom gigachada</h3>' +
              '<div>Za awans z ostatniej ławki na szczyt aury</div><b id="student">Wojdat</b>' +
              '<p>Wszystkie 16 przemian zaliczone. Kciuk ze stali, żuchwa z granitu, telefon na 1%.</p>' +
              '<div class="grades">' +
              point('Przedmiot', 'Ocena') +
              point('Mewing', '6+') +
              point('Rizz w komunikacji miejskiej', '6+') +
              point('Kod pisany na przerwie', '6+') +
              '</div>' +
              '<div class="signatures"><span>Żeberko Gen</span><span>Antek</span><span>Kserko</span><span>Szynek</span></div></div>' +
              '<label class="rename">Twoja ksywka na dyplomie<input id="nickname" maxlength="24" placeholder="Wojdat" autocomplete="off"></label>' +
              act('Drukuj / zapisz PDF', 'print') +
              go('Zobacz album', 'album')
          );
        case 'stats':
          return title(
            'Statystyki',
            'chart',
            art(
              '<h3>' +
                W.forms[l[0]].name +
                '</h3><p>Semestr ' +
                (s.resets + 1) +
                ' · Premia z albumu +' +
                e.bonus +
                '%</p>',
              'bolt'
            ) +
              point('Kliknięcie bez combo', fmt(e.tap)) +
              point('Dochód na sekundę', fmt(e.rate)) +
              point('Szansa na krytyk ×3', e.crit + '%') +
              point('Limit offline', e.hours + ' godz.') +
              (s.veteran ? point('Dawne poziomy Wojdata', '+' + s.veteran + ' / klik') : '') +
              head('Od początku gry') +
              list(Object.entries(W.metrics), ([k, name]) => point(name, full(m[k]))) +
              point('Pojedynki na aurę', s.duels) +
              point('Wygrane solo', s.soloWins) +
              point('Rekord refleksu', s.reaction ? s.reaction + ' ms' : '—') +
              point('Misje w tej wersji', s.mission) +
              (s.legacyMissions ? point('Misje w wersji 1', s.legacyMissions) : '') +
              go('Odznaki', 'album', 1)
          );
        case 'settings':
          return title(
            'Ustawienia',
            'gear',
            head('Dźwięk i obraz') +
              list(
                [
                  ['sound', 'Efekty dźwiękowe'],
                  ['music', s.riff.use ? 'Muzyka · Twój riff' : 'Muzyka 8-bit'],
                  ['motion', 'Animacje i cząstki'],
                  ['jokes', 'Teksty ekipy i memy'],
                  ['contrast', 'Większy kontrast'],
                ],
                ([key, label]) =>
                  '<label class="row spread option">' +
                  label +
                  '<input type="checkbox" role="switch" data-setting="' +
                  key +
                  '" ' +
                  (s.settings[key] ? 'checked' : '') +
                  '></label>'
              ) +
              '<label class="row spread option">Głośność <input type="range" min="0" max="100" step="1" value="' +
              s.settings.volume +
              '" data-setting="volume"></label>' +
              go(icon('music') + ' Studio basowe Antka', 'studio') +
              (W.offline.supported
                ? '<div class="block">' +
                  head('Gra bez internetu') +
                  '<p id="offlineInfo">Sprawdzam dostępność…</p><button class="secondary" data-action="offline" id="offlineSwitch" disabled>Pobierz grę</button></div>'
                : '') +
              go(icon('cup') + ' Motywy i próby ekipy', 'trials', 1) +
              head('Zapis gry') +
              '<p>' +
              (store.available
                ? 'Gra zapisuje się w tej przeglądarce. Wyeksportuj plik, żeby przenieść postęp na inne urządzenie lub inną stronę.'
                : 'Pamięć lokalna jest niedostępna. Zanim wyjdziesz, pobierz plik z zapisem.') +
              '</p>' +
              '<div class="btns">' +
              act('Eksportuj zapis', 'export') +
              act('Wczytaj plik', 'import', '', 'secondary') +
              '</div>' +
              (store.prior() ? act('Przywróć kopię sprzed zmiany', 'undo-save', '', 'subtle') : '') +
              '<div class="row spread">' +
              go('Jak grać?', 'help', 0, 'subtle') +
              go('Wyzeruj grę', 'wipe', 0, 'subtle pink') +
              '</div>'
          );
        case 'help':
          return title(
            'Jak grać?',
            'help',
            '<img class="cover" src="' +
              W.url('assets/cover.webp') +
              '" alt="Wojdat Clicker • cała ekipa na kanapie">' +
              '<p>Klikaj lub stukaj w Wojdata. Za pierwsze 15 monet kup mu nową formę w zakładce Ekipa. Naciśnij portret karty, żeby poznać szczegóły.</p>' +
              details(
                'Jak zdobyć wszystkie formy?',
                'Kupuj kartę Wojdata. Każdy z 16 awansów ma nową grafikę i zwiększa mnożnik mocy o 70%. Odwiedź Album, żeby wrócić do wcześniejszego stroju.'
              ) +
              details(
                'Ksawery, czyli Kserko z Południa',
                'Kup Ksawerego w Ekipie i otwórz jego portret. Śpioszek zarabia i ładuje kopie. Gniewek wzmacnia kliki, a z kopią podwaja zysk. Naciśnij K lub ikonę na scenie, żeby zmienić nastrój. Turbo Ksero włącza Gniewek z 67 kopiami.'
              ) +
              details(
                'Antek i Wojtyła',
                'Antek pisze kod i gra na basie. Otwórz jego portret lub ZST Radom w stopce, aby wejść do studia. Wojtyła pojawia się gościnnie. Po 113 klikach sprawdź jego portret lub naciśnij W. Kolejne prezenty wpadną co 267–467 klików.'
              ) +
              details(
                'Moc ekipy',
                'Po pierwszych 20 kliknięciach pojawi się licznik aury. Ładujesz go do 67 klików. Wybierz moc pod błyskawicą lub użyj klawiszy 1–5. Żeby włączyć moc Gena, Antka, Ksawerego lub Szynka, najpierw kup pierwszy poziom wybranej postaci.'
              ) +
              details(
                'Czat i stroje',
                'Każda forma odblokowuje jedną rozmowę z ekipą. Odpowiedź daje 1% do premii z albumu. Na końcu albumu sprawdzisz też, jak zdobyć pięć sekretnych strojów. Za ukończenie Projektu klasy w Misjach odblokujesz specjalny wygląd Wojdat.dev.'
              ) +
              details(
                'Ekipa, gadżety i zakupy hurtowe',
                'Żeberko Gen zapewnia stały dochód, a Antek wzmacnia kliki. ×10 i Max kupują tyle poziomów, na ile cię stać, w podanym limicie. Wojdat zawsze awansuje po jednej formie. Co 10 poziomów Gen, Antek, Ksawery i pety dostają premię 50% do własnej produkcji.'
              ) +
              details(
                'Combo, krytyki i dzwonek',
                'Wykonaj ' +
                  e.limit +
                  ' kliknięć z przerwami najwyżej 1,2 s. Kolejne kliknięcia przez ' +
                  e.duration / 1000 +
                  ' s mają mnożnik ×' +
                  W.comboText(e.combo) +
                  '. Po 20. kliknięciu masz ' +
                  e.crit +
                  '% szans na krytyk ×3. Złap złoty dzwonek w ciągu 7 s, żeby dostać równowartość 15 klików i 10 sekund dochodu.'
              ) +
              details(
                'Pety i wyprawy',
                'Wszystkie kupione pety zarabiają jednocześnie, jeden daje dodatkową zdolność. W zakładce Pety wybierz Wyprawy. Po powrocie odbierz monety i naklejki. Wyprawa trwa też po zamknięciu gry.'
              ) +
              details(
                'Co daje prestiż?',
                'Od formy 8 możesz rozpocząć nowy semestr ze stałą premią. Zresetujesz monety i zakupy. Kolekcje, misje i rekordy zostaną. Każda gwiazdka daje +5% do produkcji nawet po jej wydaniu.'
              ) +
              details(
                'Jak zagrać ze znajomym?',
                'W Minigrach wybierz Pojedynek na aurę, żeby grać na jednym ekranie. Po ukończeniu jednej z siedmiu pozostałych gier możesz też skopiować kod wyzwania. Znajomy wpisuje go w Minigry → Wpisz kod i dostaje tę samą planszę.'
              ) +
              details(
                'Sterowanie',
                'Tab zaznacza przycisk. Enter lub spacja aktywują go raz. Przytrzymywanie nie zwiększa wyniku. D zbiera dzwonek. K przełącza Ksawerego. W otwiera okno Wojtyły. Escape zamyka okno. W grze z plecakiem działają też strzałki i klawisze 1–3.'
              ) +
              details(
                'Zapis i zarobki offline',
                'Ekipa zarabia po zamknięciu do ' +
                  e.hours +
                  ' godz. Lokalny zapis zależy od przeglądarki i adresu. W ustawieniach pobierzesz lub wczytasz kopię gry.'
              ) +
              go(icon('people') + ' Klasa 3 · ZST w Radomiu', 'school') +
              go('Ustawienia i zapis', 'settings')
          );
        case 'wipe':
          return title(
            'Wyzerować grę?',
            'help',
            '<p>Ta operacja usunie z bieżącej rozgrywki monety, kolekcje, poziomy i rekordy. Możesz najpierw pobrać swój zapis.</p>' +
              act('Eksportuj zapis', 'export', '', 'secondary') +
              '<div class="btns">' +
              go('Anuluj', 'settings') +
              act('Usuń postępy', 'wipe', '', 'danger') +
              '</div>'
          );
        case 'import':
          return title(
            'Wczytać ten zapis?',
            'save',
            point('Najwyższa forma', pending.best) +
              point('Monety', fmt(pending.cash)) +
              point('Liczba klików', fmt(pending.clicks)) +
              '<p>Ten stan zastąpi bieżącą rozgrywkę. Dla bezpieczeństwa możesz najpierw wyeksportować obecny postęp.</p>' +
              act('Eksportuj obecny zapis', 'export', '', 'secondary') +
              '<div class="btns">' +
              go('Anuluj', 'settings') +
              act('Wczytaj', 'apply') +
              '</div>'
          );
        case 'conflict':
          return title(
            'Inna karta gry',
            'save',
            '<p>W innej karcie zapisano postęp. Ta rozgrywka jest wstrzymana, żeby nie nadpisać nowszego stanu. Możesz pobrać osobno stan tej karty.</p>' +
              act('Pobierz stan tej karty', 'export', '', 'secondary') +
              act('Przejdź do nowszego zapisu', 'reload')
          );
        case 'away':
          return title(
            'Ekipa działała!',
            'moon',
            art('<h3>Podczas nieobecności</h3>' + money(app.offline), 'moon') +
              '<p>Dochód naliczony za maksymalnie ' +
              e.hours +
              ' godz. offline.</p>' +
              act('Wracam do gry', 'close') +
              (app.invite ? go('Zobacz wyzwanie', 'invitation') : '') +
              (app.incomingRiff ? go('Otwórz riff w studiu', 'studio') : '')
          );
      }
    }
    Object.assign(W, { view, fmt, full, time, img, money });
  })(globalThis.WC);
  