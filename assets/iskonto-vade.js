(function () {
  var $ = function (id) { return document.getElementById(id); };
  var tl = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 0 });
  var one = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1 });
  // Binlik ayraç yalnızca üçlü gruplarda nokta sayılır: 1.000.000 -> 1000000, 3.5 -> 3.5
  function num(t) {
    t = t.replace(/[\s%]/g, '');
    if (t.indexOf(',') > -1) t = t.replace(/\./g, '').replace(',', '.');
    else if (/^[1-9]\d{0,2}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
    return /^\d+(\.\d*)?$/.test(t) ? parseFloat(t) : NaN;
  }
  var rules = {
    s: [1, 1e13, 'Satış tutarını yazın.'],
    m: [0.1, 100, 'Brüt kâr oranı %0,1 ile %100 arasında olmalı.'],
    d: [0, 100, 'İskonto %0 ile %100 arasında olmalı.'],
    g: [0, 720, 'Vade 0 ile 720 gün arasında olmalı.'],
    r: [0, 20, "Aylık oran %0 ile %20 arasında olmalı. Yıllık oranı 12'ye bölün."]
  };
  function calc() {
    var v = {}, err = '';
    Object.keys(rules).forEach(function (k) {
      var r = rules[k], x = num($(k).value), bad = !(x >= r[0] && x <= r[1]);
      $(k).setAttribute('aria-invalid', bad);
      if (bad && !err) err = r[2];
      v[k] = x;
    });
    $('e').hidden = !err; $('e').textContent = err;
    if (err) {
      $('big').textContent = '–';
      ['o0', 'oi', 'ov', 'ok', 'ot'].forEach(function (k) { $(k).textContent = '–'; });
      ['bk', 'bi', 'bv'].forEach(function (k) { $(k).style.width = 0; });
      return;
    }
    var base = v.s * v.m / 100, disc = v.s * v.d / 100;
    var term = (v.s - disc) * (1 - Math.pow(1 + v.r / 100, -v.g / 30));
    var left = base - disc - term, lost = disc + term;
    $('o0').textContent = tl.format(base) + ' TL';
    $('oi').textContent = tl.format(disc) + ' TL';
    $('ov').textContent = tl.format(term) + ' TL';
    $('ok').textContent = tl.format(left) + ' TL';
    $('ot').textContent = '%' + one.format(lost / v.s * 100);
    var extra = (base / left - 1) * 100;
    $('o-h').textContent = left > base * 1e-6 && lost > 0 ? 'Aynı kâr için' : 'Sonuç';
    $('big').textContent = !(left > base * 1e-6) ? 'Bu koşullarla satıştan kâr kalmıyor'
      : lost === 0 ? 'Kârınız korunuyor'
      : '%' + (extra < 10 ? one : tl).format(extra) + ' daha fazla satmanız gerekir';
    var w = Math.max(base, lost);
    $('bk').style.width = Math.max(left, 0) / w * 100 + '%';
    $('bi').style.width = disc / w * 100 + '%';
    $('bv').style.width = term / w * 100 + '%';
  }
  ['d', 'g'].forEach(function (k) {
    $(k + '-r').addEventListener('input', function () { $(k).value = one.format(this.value); calc(); });
    $(k).addEventListener('input', function () { var x = num(this.value); if (x >= 0) $(k + '-r').value = x; });
  });
  $('f').addEventListener('input', calc);
  $('f').addEventListener('submit', function (e) { e.preventDefault(); });
  $('s').addEventListener('blur', function () { var x = num(this.value); if (x > 0) this.value = tl.format(x); calc(); });
  $('copy').addEventListener('click', function () {
    var b = this, url = location.origin + location.pathname;
    function say(t) { b.textContent = t; setTimeout(function () { b.textContent = 'Bağlantıyı kopyala'; }, 2500); }
    if (!navigator.clipboard) return say(url);
    navigator.clipboard.writeText(url).then(function () { say('Kopyalandı'); }, function () { say(url); });
  });
  calc();
})();
