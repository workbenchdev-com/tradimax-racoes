(function () {
  var L = window.LOJA || {};
  var WA = (L.whatsapp || '').replace(/\D/g, '');
  if (WA && WA.length <= 11) WA = '55' + WA;

  function waLink(msg) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg); }
  function preenche(chave, texto) {
    document.querySelectorAll('[data-loja="' + chave + '"]').forEach(function (el) { el.textContent = texto; el.classList.remove('falta'); });
  }

  document.querySelectorAll('.js-wa').forEach(function (a) {
    a.href = waLink(a.getAttribute('data-msg'));
    a.target = '_blank';
    a.rel = 'noopener';
  });

  if (WA) {
    document.getElementById('sem-whatsapp').hidden = true;
    var n = WA.slice(2);
    preenche('whatsapp', '(' + n.slice(0, 2) + ') ' + n.slice(2, -4) + ' - ' + n.slice(-4));
  }
  if (L.endereco) {
    var busca = encodeURIComponent('TradiMax Rações, ' + L.endereco + ', Rio Branco - AC');
    preenche('endereco', L.endereco);
    preenche('endereco-curto', L.endereco);
    var rota = document.getElementById('rota'), mapa = document.getElementById('mapa'), quadro = document.createElement('iframe');
    rota.href = 'https://www.google.com/maps/search/?api=1&query=' + busca;
    rota.hidden = false;
    quadro.title = 'Mapa: TradiMax Rações em Rio Branco/AC';
    quadro.loading = 'lazy';
    quadro.src = 'https://www.google.com/maps?q=' + busca + '&output=embed';
    mapa.appendChild(quadro);
    mapa.hidden = false;
  }
  if (L.referencia) {
    preenche('referencia', L.referencia);
    document.querySelector('[data-loja="referencia"]').hidden = false;
  }
  if (L.instagram) {
    var perfil = L.instagram.replace('@', '');
    document.querySelectorAll('[data-instagram]').forEach(function (a) {
      a.href = 'https://www.instagram.com/' + perfil + '/';
      a.querySelector('span').textContent = '@' + perfil;
      a.hidden = false;
    });
  }

  var DIAS = [['domingo', 'Domingo'], ['segunda', 'Segunda'], ['terca', 'Terça'], ['quarta', 'Quarta'], ['quinta', 'Quinta'], ['sexta', 'Sexta'], ['sabado', 'Sábado']];
  var horario = L.horario || {};
  function minutos(t) { var p = t.trim().split(/[h:]/); return +p[0] * 60 + (+p[1] || 0); }
  function faixa(i) {
    var t = horario[DIAS[i][0]] || '', p = t.split(/\s*(?:às|-|–)\s*/);
    return p.length === 2 ? [minutos(p[0]), minutos(p[1])] : null;
  }
  function hora(min) { var m = min % 60; return Math.floor(min / 60) + 'h' + (m ? String(m).padStart(2, '0') : ''); }

  if (DIAS.some(function (d, i) { return faixa(i); })) {
    var agora = {};
    new Intl.DateTimeFormat('en-US', { timeZone: 'America/Rio_Branco', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false })
      .formatToParts(new Date()).forEach(function (x) { agora[x.type] = x.value; });
    var hoje = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(agora.weekday), min = (+agora.hour % 24) * 60 + (+agora.minute);
    var tabela = document.getElementById('hours'), selo = document.getElementById('now');
    [1, 2, 3, 4, 5, 6, 0].forEach(function (i) {
      var linha = tabela.insertRow(), f = faixa(i);
      linha.insertCell().textContent = DIAS[i][1];
      linha.insertCell().textContent = f ? hora(f[0]) + ' – ' + hora(f[1]) : 'Fechado';
      if (i === hoje) linha.classList.add('today');
    });
    var f = faixa(hoje), aberto = !!f && min >= f[0] && min < f[1], texto;
    if (aberto) texto = 'Aberto agora · até ' + hora(f[1]);
    else if (f && min < f[0]) texto = 'Fechado · abre hoje às ' + hora(f[0]);
    else {
      var prox = (hoje + 1) % 7;
      while (!faixa(prox)) prox = (prox + 1) % 7;
      texto = 'Fechado · abre ' + (prox === (hoje + 1) % 7 ? 'amanhã' : DIAS[prox][1].toLowerCase()) + ' às ' + hora(faixa(prox)[0]);
    }
    selo.classList.toggle('open', aberto);
    selo.querySelector('span').textContent = texto;
    selo.hidden = tabela.hidden = false;
    document.getElementById('sem-horario').hidden = true;
  }

  function valida(form, campos) {
    var falta = null;
    campos.forEach(function (n) {
      var c = form[n], vazio = !c.value.trim();
      c.closest('.field').classList.toggle('erro', vazio);
      c.setAttribute('aria-invalid', vazio);
      if (vazio && !falta) falta = c;
    });
    if (falta) falta.focus();
    return !falta;
  }

  var vf = document.getElementById('varejoForm'), endereco = document.getElementById('e-end-wrap');
  function comEntrega() { return vf.receber.value === 'Quero consultar a entrega'; }
  vf.querySelectorAll('input[name=receber]').forEach(function (r) { r.addEventListener('change', function () { endereco.hidden = !comEntrega(); }); });
  vf.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!valida(vf, comEntrega() ? ['pedido', 'endereco', 'nome'] : ['pedido', 'nome'])) return;
    window.open(waLink('Olá! Vim pelo site da TradiMax e quero fazer um *pedido*.\n*Pedido:* ' + vf.pedido.value.trim() +
      '\n*Como receber:* ' + vf.receber.value + (comEntrega() ? '\n*Endereço:* ' + vf.endereco.value.trim() : '') +
      '\n*Nome:* ' + vf.nome.value.trim()), '_blank', 'noopener');
  });

  var af = document.getElementById('atacadoForm');
  af.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!valida(af, ['volume', 'nome', 'cidade'])) return;
    var itens = [].filter.call(af.querySelectorAll('input[name=itens]'), function (i) { return i.checked; }).map(function (i) { return i.value; }).join(', ');
    window.open(waLink('Olá! Vim pelo site da TradiMax e quero uma *cotação de atacado*.\n' + (itens ? '*Produtos:* ' + itens + '\n' : '') +
      '*Marcas e quantidades:* ' + af.volume.value.trim() + '\n*Tipo de negócio:* ' + af.tipo.value +
      '\n*Nome e loja:* ' + af.nome.value.trim() + '\n*Cidade:* ' + af.cidade.value.trim()), '_blank', 'noopener');
  });
  document.querySelectorAll('[data-marca-item]').forEach(function (a) {
    a.addEventListener('click', function () { af.querySelector('input[value="' + a.getAttribute('data-marca-item') + '"]').checked = true; });
  });

  var lb = document.getElementById('lightbox'), lbImg = document.getElementById('lbImg');
  document.querySelectorAll('.bn').forEach(function (b) {
    b.addEventListener('click', function () {
      var im = b.querySelector('img');
      lbImg.src = b.getAttribute('data-full');
      lbImg.alt = im ? im.alt : (b.getAttribute('aria-label') || '');
      lb.classList.toggle('lb-grande', b.hasAttribute('data-grande'));
      if (lb.showModal) lb.showModal(); else window.open(lbImg.src, '_blank');
    });
  });
  document.getElementById('lbClose').addEventListener('click', function () { lb.close(); });
  lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });

  var tabs = document.querySelectorAll('.tabs [role="tab"]');
  function seleciona(t) {
    tabs.forEach(function (x) {
      var on = x === t;
      x.setAttribute('aria-selected', on);
      x.tabIndex = on ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
    });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { seleciona(t); });
    t.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var alvo = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      seleciona(alvo);
      alvo.focus();
    });
  });

  var burger = document.getElementById('burger'), menu = document.getElementById('menu'), nav = document.getElementById('nav');
  burger.addEventListener('click', function () { burger.setAttribute('aria-expanded', menu.classList.toggle('open')); });
  menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { menu.classList.remove('open'); burger.setAttribute('aria-expanded', false); }); });
  window.addEventListener('scroll', function () { nav.classList.toggle('scrolled', window.scrollY > 10); }, { passive: true });

  document.getElementById('ano').textContent = new Date().getFullYear();

  var revelar = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    revelar.forEach(function (el, i) { el.style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(el); });
  } else {
    revelar.forEach(function (el) { el.classList.add('in'); });
  }
})();
