/* Podpisy do odblokowanych scen. Własne napisy gracza zostają tylko w otwartym edytorze. */
(function (W) {
    'use strict';
    const lines = [
      ['Ja na lekcji', 'telefon pod ławką też na lekcji'],
      ['Miałem dziś zrobić trening', 'zrobiłem 15 klików'],
      ['Pani pyta, czemu nie odpowiadam', 'przecież mam serię mewingu'],
      ['Kanary wsiadają', 'ja mam bilet na aurę'],
      ['Kiedy reszty nie trzeba', 'bo sklepik już jest twój'],
      ['Jedna pompka później', 'parter jest na pierwszym piętrze'],
      ['Wpisz hasło do szkolnego Wi-Fi', 'żuchwa rozpoznana'],
      ['Miałem wrócić przed 20', 'wracam jako prezes osiedla'],
      ['Portfel po wypłacie', 'do pierwszej wizyty w sklepiku'],
      ['Prognoza na jutro', 'lokalne opady aury'],
      ['Telefon się rozładował', 'podłącz mnie do ładowarki'],
      ['Kiedy pani mówi', 'kartkówka była dla żartu'],
      ['Zrobiłem jedno zadanie na tablicy', 'teraz mówią mi profesor'],
      ['Spóźniłem się na 67', 'to był ostatni na Ziemi'],
      ['Nie grzeje mnie sprawdzian', 'to telefon po pięciu minutach'],
      ['Kto ma notatki?', 'wyświetlono w 3 galaktykach'],
      ['Zostałem absolutnym gigachadem', 'i znowu siedzę w tej samej ławce'],
      ['Odpisuję w sekundę', 'na pytanie sprzed trzech dni'],
      ['Pani mówi, że gramy za dużo', 'wygrałem właśnie jej lekcję'],
      ['Szefie, po ile bułki?', 'dla swoich za okruszek'],
      ['Ukończyłem szkołę', 'dalej mam zadanie na jutro'],
      ['Kiedy kod działa za pierwszym razem', 'Sprawdzam, czy odpaliłem właściwy plik'],
    ];
    const portraits = [
      ['Obudźcie mnie na Południu', 'W sensie o dwunastej'],
      ['Ktoś wyłączył mi drzemkę', 'Południowski gniewek aktywny'],
      ['ZST Radom, trzecia klasa', 'U mnie działa, proszę pana'],
      ['Kiedy mówili, że nie słychać basu', 'Wyłączam go na jedną zwrotkę'],
      ['Szynek zna skrót', 'Dopiero co tu byliśmy'],
    ];
    const extras = [
      ['Kiedy na grupie pytają', 'kto jutro idzie do szkoły'],
      ['Moja ostatnia szara komórka', 'po sześciu shortach'],
      ['Wojtyła mówi, że ma plan', 'to już trzecia przesiadka'],
      ['Aura +1000', 'obecność −1'],
      ['Ja po jednym „rel”', 'na czacie klasowym'],
      ['Dzwonek jest dla nauczyciela', 'a ten złoty jest dla mnie'],
      ['Mamo, tylko jeden klik', 'w międzyczasie zmienił się semestr'],
      ['Gen wysłał odpowiedzi', 'do innej grupy'],
      ['Na telefonie 1%', 'w dzienniku podobnie'],
      ['Nikt nic', 'ja po usłyszeniu liczby 67'],
      ['Zobaczyłem własne odbicie', 'w wygaszonym telefonie'],
      ['Plan lekcji na piątek', 'siedem godzin farmienia aury'],
      ['Kiedy wyłączasz alarm', 'i budzisz się po maturze'],
    ];
    // Portrety gościnne mają własny zakres identyfikatorów, poza numerami form.
    const captions = (id) => [id >= 101 ? portraits[id - 101] : lines[id], ...extras];
    const memeSubject = (id) => {
      if (id < 101) return { name: W.costume(id).name, path: 'assets/forms/' + id + '.webp' };
      const i = id - 101;
      const name = [...W.moods, 'Antek w pracowni', 'Antek na basie', 'Szynek nocą'][i];
      return { name, path: 'assets/objects/' + [20, 21, 22, 23, 27][i] + '.webp' };
    };
    const size = 960;
    // Dwie linie o podobnej długości. Pojedyncze długie słowo też mieści się w kadrze.
    function wrap(ctx, str) {
      const s = str.toLocaleUpperCase('pl-PL').replace(/\s+/gu, ' ').trim();
      if (!s) return [];
      if (ctx.measureText(s).width <= size - 60) return [s];
      let best,
        width = Infinity;
      const words = s.split(' ');
      for (let i = 1; i < words.length; i++) {
        const rows = [words.slice(0, i).join(' '), words.slice(i).join(' ')];
        const current = Math.max(...rows.map((row) => ctx.measureText(row).width));
        if (current < width) {
          best = rows;
          width = current;
        }
      }
      if (!best || width > 1.8 * size) {
        const chars = Array.from(s);
        const mid = Math.ceil(chars.length / 2);
        best = [chars.slice(0, mid).join('').trim(), chars.slice(mid).join('').trim()];
      }
      return best;
    }
    function drawCaption(ctx, str, bottom, pixel) {
      const family = pixel ? '700 82px Pixel, sans-serif' : '400 64px Bungee, sans-serif';
      ctx.font = family;
      const rows = wrap(ctx, str);
      if (!rows.length) return;
      const longest = Math.max(...rows.map((row) => ctx.measureText(row).width));
      const scale = Math.min(1, (size - 58) / Math.max(1, longest));
      const h = (pixel ? 81 : 74) * scale;
      const y = bottom ? size - 26 - rows.length * h : 20;
      const gradient = ctx.createLinearGradient(
        0,
        bottom ? size : 0,
        0,
        bottom ? size - h * rows.length - 75 : h * rows.length + 75
      );
      gradient.addColorStop(0, 'rgba(9,4,23,.66)');
      gradient.addColorStop(1, 'rgba(9,4,23,0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, bottom ? size - h * rows.length - 75 : 0, size, h * rows.length + 75);
      ctx.save();
      ctx.translate(size / 2, y + h * 0.54);
      ctx.scale(scale, scale);
      ctx.lineJoin = 'round';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = pixel ? 14 : 12;
      ctx.strokeStyle = '#12091d';
      ctx.fillStyle = pixel && bottom ? '#ffdc54' : '#fffef7';
      rows.forEach((s, i) => {
        const baseline = (i * h) / scale;
        ctx.strokeText(s, 0, baseline + 4);
        ctx.strokeText(s, 0, baseline);
        ctx.fillText(s, 0, baseline);
      });
      ctx.restore();
    }
  
    class Meme {
      constructor(el, id, message) {
        this.el = el;
        this.id = id;
        this.message = message;
        this.canvas = el.querySelector('canvas');
        this.ctx = this.canvas.getContext('2d');
        this.lines = Array.from(el.querySelectorAll('input'));
        this.button = el.querySelector('[data-meme="download"]');
        this.pixel = false;
        this.bank = captions(id);
        this.setCaption(0);
        this.image = new Image();
        const decode = new Promise((resolve, reject) => {
          this.image.onload = resolve;
          this.image.onerror = reject;
        });
        this.image.src = W.url(memeSubject(id).path);
        const pl = 'WOJDAT ŁÓDŹ ŚCIĄGNIĘĆ ŻŃ';
        const fonts = document.fonts
          ? ['64px Bungee', '700 82px Pixel'].map((font) => document.fonts.load(font, pl).catch(() => {}))
          : [];
        Promise.all([decode, ...fonts])
          .then(() => {
            if (!this.canvas.isConnected) return;
            this.ready = true;
            this.button.disabled = false;
            this.draw();
          })
          .catch(() => {
            if (this.canvas.isConnected) this.message('Nie udało się odczytać obrazu.');
          });
        el.oninput = () => this.draw();
        el.onclick = (e) => {
          const target = e.target.closest('[data-meme]');
          if (!target) return;
          switch (target.dataset.meme) {
            case 'shuffle':
              this.setCaption(
                (this.current + 1 + Math.floor(Math.random() * (this.bank.length - 1))) % this.bank.length
              );
              break;
            case 'style':
              this.pixel = !this.pixel;
              target.textContent = this.pixel ? 'Styl pikselowy' : 'Styl klasyczny';
              this.draw();
              break;
            case 'download':
              this.download();
              break;
          }
        };
      }
      setCaption(i) {
        this.current = i;
        this.lines.forEach((el, j) => {
          el.value = this.bank[i][j];
        });
        this.draw();
      }
      draw() {
        if (!this.ready) return;
        const c = this.ctx;
        c.imageSmoothingEnabled = false;
        c.drawImage(this.image, 0, 0, size, size);
        this.lines.forEach((el, i) => drawCaption(c, el.value, !!i, this.pixel));
        this.canvas.setAttribute(
          'aria-label',
          memeSubject(this.id).name + ' • ' + this.lines.map((el) => el.value).join(' • ')
        );
      }
      download() {
        if (!this.ready || this.button.disabled) return;
        this.button.disabled = true;
        const failed = () => {
          this.button.disabled = false;
          this.el.querySelector('.save-help').hidden = false;
        };
        try {
          this.canvas.toBlob((blob) => {
            if (!this.canvas.isConnected) return;
            if (!blob) {
              failed();
              return;
            }
            const a = document.createElement('a'),
              url = URL.createObjectURL(blob);
            a.download = 'wojdat-forma-' + this.id + '.png';
            a.href = url;
            a.click();
            setTimeout(() => URL.revokeObjectURL(url), 20000);
            this.button.disabled = false;
          }, 'image/png');
        } catch {
          failed();
        }
      }
    }
    Object.assign(W, { Meme, captions, memeSubject });
  })(globalThis.WC);
  