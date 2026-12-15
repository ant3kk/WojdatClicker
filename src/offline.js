(function (W) {
    'use strict';
    const root = new URL(
      './',
      ['http:', 'https:'].includes(location.protocol) ? location.href : 'https://localhost/'
    );
    const own = new URL('sw.js', root).href;
    const supported =
      !!document.querySelector('link[rel="manifest"]') &&
      ['http:', 'https:'].includes(location.protocol) &&
      window.isSecureContext &&
      'serviceWorker' in navigator;
    async function current() {
      if (!supported) return null;
      const reg = await navigator.serviceWorker.getRegistration(root.href);
      if (!reg || reg.scope !== root.href) return null;
      const worker = reg.active || reg.waiting || reg.installing;
      if (worker && worker.scriptURL !== own) throw Error('To miejsce jest już używane przez inną aplikację.');
      return reg;
    }
    async function enable() {
      await current();
      const reg = await navigator.serviceWorker.register(own, { scope: root.href, updateViaCache: 'none' });
      if (reg.active || reg.waiting) return;
      const worker = reg.installing;
      if (!worker) throw Error('Nie można pobrać gry.');
      await new Promise((resolve, reject) => {
        function change() {
          if (['installed', 'activating', 'activated'].includes(worker.state)) resolve();
          if (worker.state === 'redundant') reject(Error('Pobieranie przerwane.'));
        }
        worker.addEventListener('statechange', change);
        change();
      });
    }
    async function disable() {
      const reg = await current();
      if (reg) await reg.unregister();
      const prefix = 'wojdat:' + root.href + ':';
      for (const name of await caches.keys()) if (name.startsWith(prefix)) await caches.delete(name);
    }
    W.offline = { supported, current, enable, disable };
  })(globalThis.WC);
  