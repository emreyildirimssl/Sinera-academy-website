(function () {
  // Firmaya özel linkte (?k=kod) yalnızca kod, olay türü ve zaman kaydedilir; çerez, IP veya kişisel veri yok.
  var KEY = 'sb_publishable_oHrQgz8SfAD3eJuW8q9fRg_VQJK1hcX';
  var m = /[?&]k=([a-z0-9-]{1,40})(?:&|$)/i.exec(location.search);
  var kod = m ? m[1].toLowerCase() : null;
  function log(olay) {
    try {
      fetch('/sb/rest/v1/harita_olaylari/', {
        method: 'POST', keepalive: true,
        headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify({ kod: kod, olay: olay })
      }).catch(function () {});
    } catch (e) {}
  }
  log('ziyaret');
  var links = document.querySelectorAll('[data-olay]');
  for (var i = 0; i < links.length; i++) {
    links[i].addEventListener('click', function (e) { log(e.currentTarget.getAttribute('data-olay')); });
  }
})();
