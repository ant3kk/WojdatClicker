(function (W) {
    'use strict';
    // Ikony z siatki 24×24. Wspólne symbole nie powielają ścieżek w każdym przycisku.
    const glyphs = {
      bolt: 'M11 1h9v3h-2v3h-2v3h6v3h-3v3h-3v3h-3v2h-3v2H6v-4h2v-5H2v-3h3V8h2V5h2V3h2z',
      cursor: 'M4 1h3v2h2v2h3v2h2v2h3v2h3v3h-7v2h2v3h2v3h-5v-2h-2v-3H8v2H4z',
      people:
        'M5 3h7v2h2v5h-2v2H5v-2H3V5h2zM3 14h11v2h2v5H1v-5h2zM16 5h4v2h2v4h-2v2h-4zM17 15h4v2h2v4h-5v-5h-1z',
      paw: 'M1 9h4v6H1zm5-6h5v7H6zm7 0h5v7h-5zm6 6h4v6h-4zM9 12h6v2h2v2h2v5h-5v-1h-4v1H5v-5h2v-2h2z',
      up: 'M10 2h4v3h3v3h3v3h3v3h-7v8H8v-8H1v-3h3V8h3V5h3z',
      bag: 'M7 2h10v2h2v4h3v14H2V8h3V4h2zm2 3v3h6V5zm-4 6v8h14v-8h-2v3h-3v-3h-4v3H7v-3z',
      clock: 'M6 1h12v2h3v3h2v12h-2v3h-3v2H6v-2H3v-3H1V6h2V3h3zm1 3v2H4v12h3v2h10v-2h3V6h-3V4zm4 2h3v6h3v3h-6z',
      audio: 'M1 9h4V7h3V4h5v16H8v-3H5v-2H1zm14-1h3v8h-3zm2-5h3v2h2v3h2v8h-2v3h-2v2h-3v-3h2V6h-2z',
      mute: 'M1 9h4V7h3V4h5v16H8v-3H5v-2H1zm14-1h3v2h2V8h3v3h-2v2h2v3h-3v-2h-2v2h-3v-3h2v-2h-2z',
      gear: 'M9 1h6v3h3V2h2v2h2v3h-2v2h3v6h-3v2h2v3h-2v2h-3v-2h-2v3H9v-3H7v2H4v-2H2v-3h2v-2H1V9h3V7H2V4h2V2h3v2h2zM10 8v2H8v4h2v2h4v-2h2v-4h-2V8z',
      close: 'M3 3h4v3h3v3h4V6h3V3h4v4h-3v3h-3v4h3v3h3v4h-4v-3h-3v-3h-4v3H7v3H3v-4h3v-3h3v-4H6V7H3z',
      right: 'M7 3h4v2h3v3h3v2h2v4h-2v2h-3v3h-3v2H7v-4h3v-3h3v-4h-3V7H7z',
      left: 'M17 3h-4v2h-3v3H7v2H5v4h2v2h3v3h3v2h4v-4h-3v-3h-3v-4h3V7h3z',
      help: 'M5 2h14v2h3v16h-3v2H5v-2H2V4h3zm3 4v2H6v3h4V9h4v2h-4v4h4v-2h3V6zm2 11v2h4v-2z',
      chart: 'M2 12h5v10H2zM10 3h5v19h-5zM18 7h5v15h-5z',
      save: 'M2 2h17v2h2v2h2v16H2zm4 2v6h11V4h-3v4h-3V4zm1 10v6h10v-6z',
      check: 'M2 10h4v3h3v3h2v-3h2v-3h2V7h2V4h5v4h-2v3h-2v3h-2v3h-2v3H8v-2H6v-2H4v-2H2z',
      lock: 'M8 2h8v2h2v6h3v12H3V10h3V4h2zm1 3v5h6V5zm1 8v3h1v3h2v-3h1v-3z',
      copy: 'M3 1h14v3H6v13H3zM8 6h14v17H8zm3 3v11h8V9z',
      grid: 'M2 2h9v9H2zm11 0h9v9h-9zM2 13h9v9H2zm11 0h9v9h-9z',
      building:
        'M10 1h4v3h3v3h3v3h3v2h-2v10h-7v-7h-4v7H3V12H1v-2h3V7h3V4h3zm0 6v4h4V7zM5 13v4h2v-4zm12 0v4h2v-4z',
      code: 'M7 5H5v2H3v2H1v6h2v2h2v2h3v-3H6v-2H4v-4h2V8h2V5zm10 0h2v2h2v2h2v6h-2v2h-2v2h-3v-3h2v-2h2v-4h-2V8h-2V5zM13 2h3v5h-2v5h-1v5h-2v5H8v-5h2v-5h1V7h2z',
      music: 'M8 4h6V2h8v16h-2v2h-5v-2h-1v-4h5V7h-5v2h-3v11H9v2H3v-2H1v-4h7z',
      moon: 'M8 1h5v3h-3v8h2v3h3v2h5v-2h3v4h-3v2h-3v2H7v-2H4v-3H2V7h2V4h4z',
      printer: 'M6 2h12v5H6zm-4 7h20v9h-3v4H5v-4H2zm6 5v6h8v-6zm9-3v2h3v-2z',
      bus: 'M5 2h14v2h2v16h-2v3h-4v-3H9v3H5v-3H3V4h2zm1 4v6h12V6zm0 9v2h3v-2zm9 0v2h3v-2z',
      glasses: 'M1 6h22v7h-2v3h-7v-2h-1v-4h-2v4h-1v2H3v-3H1zM4 9v3h2V9zm12 0v3h2V9z',
      key: 'M13 1h8v2h2v9h-2v2h-7v2h-2v2H9v3H6v2H1v-5h2v-2h3v-2h2v-2h2V4h3zm3 4v4h4V5z',
      pizza: 'M2 2h14v2h4v3h2v6h-3v2h-4v2h-4v2H7v2H3V9H2zm4 3v3h3V5zm5 4v3h3V9z',
      grade: 'M3 1h16v2h2v19H3zm3 4v3h3V6h3v8H9v3h9v-3h-3V4H8v1zM5 11v2H4v2h1v2h2v-2h1v-2H7v-2z',
      card: 'M1 4h22v16H1zm3 3v10h2v-3h3v-3h3v3h2v-2h3v3h3V7zm11 1h3v3h-3z',
      chat: 'M3 2h18v2h2v12h-2v2h-9v2H9v2H5v-4H3v-2H1V4h2zm2 6v4h3V8zm6 0v4h3V8zm6 0v4h3V8z',
    };
    const path = (fill, d) => '<path fill="' + fill + '" fill-rule="evenodd" d="' + d + '"/>';
    const color = {
      coin:
        path('#e58124', 'M7 1h10v2h3v2h2v3h1v9h-2v3h-3v2h-3v1H7v-2H4v-2H2v-3H1V7h2V4h2V3h2z') +
        path('#ffdc3f', 'M7 1h10v2h3v3h2v9h-2v3h-3v2H7v-1H5v-2H3v-3H2V7h2V5h2V3h1z') +
        path('#ffb324', 'M8 4h8v2h2v2h1v7h-2v2H7v-2H5V8h1V6h2z') +
        path('#a84d24', 'M6 8h2v4h1v2h1v-3h1V9h2v2h1v3h1v-2h1V8h2v6h-1v2h-4v-2h-2v2H7v-2H6z') +
        path('#fff8a0', 'M8 1h8v2H8zM5 3h3v2H5zM3 5h2v4H3zM16 18h2v1h-2z'),
      fire:
        path('#ff6940', 'M10 1h3v2h3v3h2v5h2V8h2v10h-2v2h-3v2H7v-2H4v-3H2v-6h2V8h3v4h2V7h2V4h-1z') +
        path('#ffbe36', 'M12 8h2v4h2v3h2v4h-2v3H8v-2H6v-5h3v2h1v-5h2z') +
        path('#fff798', 'M12 15h2v3h1v4h-5v-4h2z'),
      star:
        path(
          '#ffce3c',
          'M10 1h4v3h1v3h3v1h5v4h-2v2h-3v4h1v4h-4v-2h-2v-1h-2v1H9v2H5v-4h1v-4H3v-2H1V8h5V7h3V4h1z'
        ) + path('#fff8ab', 'M10 3h2v6H9v2H4V9h4V8h2z'),
      crown:
        path('#ffc334', 'M1 5h3v2h2v2h2V7h2V4h1V2h2v2h1v3h2v2h2V7h2V5h3v5h-1v5h-2v5H4v-5H2v-5H1z') +
        path('#fff596', 'M1 4h3v3H1zm10-2h2v4h-2zm9 2h3v3h-3zM5 17h14v2H5z') +
        path('#ec678e', 'M10 11h4v4h-4z'),
      book:
        path('#a27af5', 'M1 3h8v1h2v2h2V4h2V3h8v17h-9v2h-4v-2H1z') +
        path('#fff2c9', 'M3 2h6v1h2v14H8v-1H3zm12 0h6v14h-5v1h-3V3h2z') +
        path('#eb6191', 'M16 2h3v9h-1v-1h-2z'),
      bell:
        path('#ed8b2f', 'M10 1h4v3h3v2h2v7h2v2h2v4H1v-4h2v-2h2V6h2V4h3zm0 19h4v3h-4z') +
        path('#ffdb42', 'M10 1h4v3h2v3h1v6h2v2h2v2H3v-2h2v-2h1V7h2V5h2z') +
        path('#fff8b6', 'M8 6h3v2H9v5H7V8h1zM4 15h13v1H4z'),
      pad:
        path('#a189ff', 'M4 5h16v2h2v4h1v9h-5v-2h-2v-2H8v2H6v2H1v-9h1V7h2z') +
        path('#e5d7ff', 'M4 4h6v1h4V4h6v2h1v3h1v8h-3v-2h-2v-2H7v2H5v2H2V9h1V6h1z') +
        path('#35244c', 'M6 7h2v2h2v2H8v2H6v-2H4V9h2z') +
        path('#fe537d', 'M16 7h3v3h-3z') +
        path('#6836c7', 'M13 10h3v3h-3z'),
      cup:
        path('#ffa62d', 'M5 2h14v2h5v8h-3v2h-5v2h-2v3h5v3H5v-3h5v-3H8v-2H3v-2H0V4h5zm0 5H2v3h3zm14 0v3h3V7z') +
        path('#ffdf47', 'M5 2h14v9h-2v2h-2v2H9v-2H7v-2H5zM6 19h12v2H6z') +
        path('#fff8ae', 'M7 3h3v7H7zM5 2h14v2H5z'),
    };
    const sprite = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    sprite.setAttribute('aria-hidden', 'true');
    sprite.setAttribute('class', 'sprite');
    sprite.innerHTML = [...Object.keys(glyphs), ...Object.keys(color)]
      .map(
        (name) =>
          '<symbol id="i-' +
          name +
          '" viewBox="0 0 24 24">' +
          (color[name] || path('currentColor', glyphs[name])) +
          '</symbol>'
      )
      .join('');
    document.body.prepend(sprite);
    W.icon = (name, cls = '') =>
      '<svg aria-hidden="true" focusable="false" class="ico ' +
      cls +
      '"><use href="#i-' +
      name +
      '"></use></svg>';
    W.icons = (root) =>
      root.querySelectorAll('[data-icon]').forEach((x) => (x.innerHTML = W.icon(x.dataset.icon)));
    W.icons(document);
  })(globalThis.WC);
  