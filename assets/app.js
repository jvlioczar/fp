var PT = document.documentElement.lang.indexOf('pt') === 0;
(function () {
  function abre() { var d = document.querySelector('.abre-indice'); if (d && location.hash === '#indice') d.open = true; }
  window.addEventListener('hashchange', abre);
  abre();
})();
(function () {
  var campo = document.getElementById('hero-busca'), caixa = document.getElementById('hero-resultados');
  if (!campo) return;
  function limpa(s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }
  function linha(texto, tipo, url) {
    var li = document.createElement('li'), a = document.createElement('a'), s = document.createElement('small');
    a.href = url; a.textContent = texto; s.textContent = tipo; a.appendChild(s); li.appendChild(a); caixa.appendChild(li);
  }
  campo.addEventListener('input', function () {
    var t = limpa(campo.value);
    caixa.textContent = '';
    caixa.hidden = t.length < 2;
    if (caixa.hidden || !window.BUSCA) return;
    // listas cujo nome contém o que foi digitado: a de nome igual vem primeiro
    function peso(x) { var n = limpa(x[0]); return n === t ? 0 : n.indexOf(t) === 0 ? 1 : 2; }
    BUSCA.l.filter(function (x) { return limpa(x[0]).indexOf(t) >= 0; }).sort(function (a, b) { return peso(a) - peso(b); }).slice(0, 20)
      .forEach(function (x) { linha(x[0], PT ? 'lista' : 'list', x[1]); });
    // quem busca um país quer as listas, não os nomes
    var pais = (BUSCA.c || []).some(function (c) { var n = limpa(c); return n === t || (t.length > 3 && n.indexOf(t) === 0); });
    if (!pais) BUSCA.f.filter(function (n) { return limpa(n).indexOf(t) >= 0; }).slice(0, 7)
      .forEach(function (n) { linha(n, (BUSCA.r || {})[n] || (PT ? 'filósofo' : 'philosopher'), (PT ? 'filosofos' : 'philosophers') + '.html?q=' + encodeURIComponent(n)); });
    if (!caixa.children.length) { var li = document.createElement('li'); li.textContent = PT ? 'Nada encontrado.' : 'Nothing found.'; caixa.appendChild(li); }
  });
  campo.addEventListener('keydown', function (e) {
    var a = caixa.querySelector('a');
    if (e.key === 'Enter' && a) location.href = a.href;
  });
})();
(function () {
  var busca = document.getElementById('busca'), ordem = document.getElementById('ordem'), ul = document.getElementById('todos');
  if (!busca || !ul) return;
  var itens = Array.prototype.slice.call(ul.children);
  function limpa(s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }
  busca.addEventListener('input', function () {
    var t = limpa(busca.value), n = 0;
    itens.forEach(function (li) {
      li.hidden = li.dataset.busca.indexOf(t) < 0;
      if (!li.hidden) n++;
    });
    document.getElementById('vazio').hidden = n > 0;
  });
  var q = new URLSearchParams(location.search).get('q');
  if (q) { busca.value = q; busca.dispatchEvent(new Event('input')); }
  ordem.addEventListener('change', function () {
    var l = itens.slice();
    if (ordem.value === 'n') l.sort(function (a, b) { return b.dataset.n - a.dataset.n; });
    l.forEach(function (li) { ul.appendChild(li); });
  });
})();

// cartões entram suavemente quando aparecem na tela
(function () {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var io = new IntersectionObserver(function (es) {
    var n = 0;
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var c = e.target;
      c.style.animationDelay = (n++ % 4) * 25 + 'ms';
      c.classList.remove('espera');
      c.classList.add('entra');
      c.addEventListener('animationend', function () { c.classList.remove('entra'); }, { once: true });
      io.unobserve(c);
    });
  }, { rootMargin: '0px 0px -40px' });
  document.querySelectorAll('.cartao').forEach(function (c) {
    if (c.getBoundingClientRect().top > innerHeight) { c.classList.add('espera'); io.observe(c); }
  });
})();

// botão de voltar ao topo
(function () {
  var b = document.createElement('button');
  b.type = 'button';
  b.className = 'ao-topo';
  var rotulo = PT ? 'Voltar ao topo' : 'Back to top';
  b.setAttribute('aria-label', rotulo);
  b.title = rotulo;
  b.hidden = true;
  b.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="currentColor" d="M4 12l1.41 1.41L11 7.83V20h2V7.83l5.58 5.59L20 12l-8-8-8 8z"/></svg>';
  b.addEventListener('click', function () {
    window.scrollTo(0, 0);
  });
  document.body.appendChild(b);
  function ver() { b.hidden = window.pageYOffset < 600; }
  window.addEventListener('scroll', ver, { passive: true });
  ver();
})();

// listas com mais de 30 nomes: mostra os 30 primeiros, com botão para expandir e recolher
(function () {
  document.querySelectorAll('ol.rank').forEach(function (ol) {
    var resto = Array.prototype.slice.call(ol.children, 30);
    if (!resto.length) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'ver-mais';
    function por(aberta) {
      resto.forEach(function (li) { li.classList.toggle('fora', !aberta); });
      b.setAttribute('aria-expanded', aberta);
      b.textContent = aberta ? (PT ? 'Mostrar os 30 primeiros' : 'Show the first 30')
        : (PT ? 'Ver mais ' + resto.length + (resto.length > 1 ? ' nomes' : ' nome')
              : 'Show ' + resto.length + (resto.length > 1 ? ' more names' : ' more name'));
    }
    b.addEventListener('click', function () {
      var abrir = b.getAttribute('aria-expanded') !== 'true';
      por(abrir);
      if (!abrir) b.scrollIntoView({ block: 'center' });
    });
    por(false);
    ol.parentNode.insertBefore(b, ol.nextSibling);
  });
})();
