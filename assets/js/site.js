/* ==========================================================================
   FEBRA — comportamiento del sitio (sustituye a la app React de Base44).
   Sin dependencias. Secciones:
     1. Utilidades          6. Asistente FEBRA
     2. Idiomas (i18n)      7. Menú móvil
     3. Animaciones         8. Acciones (data-open / data-scroll / login)
     4. Componentes con estados (slider, pestañas, línea de tiempo)
     5. Acordeones (FAQ)    9. Formularios   10. Mapa   11. Catálogos
   ========================================================================== */
(function () {
  'use strict';
  var CFG = window.FEBRA_CONFIG || {};
  var ROOT = (function () {           // ruta base del sitio ('' o '../')
    var s = document.querySelector('script[src*="assets/js/site.js"]');
    return s ? s.getAttribute('src').replace(/assets\/js\/site\.js.*$/, '') : '';
  })();

  /* ------------------------------------------------------------------ 1. Utilidades */
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function fromTpl(sel) {
    var t = document.querySelector(sel);
    if (!t) return null;
    var n = t.content.firstElementChild;
    return n ? n.cloneNode(true) : null;
  }
  function loadScript(src) {
    return new Promise(function (ok, ko) {
      var s = document.createElement('script');
      s.src = src; s.onload = ok; s.onerror = ko;
      document.head.appendChild(s);
    });
  }
  function loadCss(href) {
    if ($('link[href="' + href + '"]')) return;
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href;
    document.head.appendChild(l);
  }
  function wa(num, text) { return 'https://wa.me/' + num + (text ? '?text=' + encodeURIComponent(text) : ''); }
  function toast(msg, isError) {
    var t = document.createElement('div');
    t.className = 'febra-toast' + (isError ? ' is-error' : '');
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 4000);
  }
  window.FEBRA = { $: $, $$: $$, fromTpl: fromTpl, root: ROOT, wa: wa, toast: toast, loadScript: loadScript, loadCss: loadCss };

  /* ------------------------------------------------------------------ 2. Idiomas (i18n)
     El HTML está en español. Cada idioma es un diccionario {texto en español: traducción}
     (assets/i18n/<idioma>.js). Se traducen nodos de texto y algunos atributos; los nodos
     que se agregan después (pestañas, menús, modales) se traducen automáticamente. */
  var LANG_KEY = 'febra_lang';
  var lang = 'es';
  var DICT = null;
  var ORIGINAL = new WeakMap();      // nodo -> texto original en español
  var ATTRS = ['placeholder', 'title', 'alt', 'aria-label'];
  var PAGE = document.body.getAttribute('data-page') || '';
  try { lang = localStorage.getItem(LANG_KEY) || 'es'; } catch (e) {}
  if ((CFG.idiomas || []).indexOf(lang) < 0) lang = 'es';

  function norm(s) { return s.replace(/\s+/g, ' ').trim(); }
  // Busca la traducción según la zona donde está el texto: encabezado, pie o contenido de la página.
  function exact(key, el) {
    var z = DICT.zonas || {}, pg = DICT.paginas && DICT.paginas[PAGE];
    var zone = el && el.closest ? (el.closest('header') ? z.encabezado : el.closest('footer') ? z.pie : el.closest('main') ? pg : null) : null;
    if (zone && zone[key] != null) return zone[key];
    return DICT.textos[key] != null ? DICT.textos[key] : null;
  }
  function lookup(es, el) {
    if (!DICT) return null;
    var key = norm(es);
    if (!key) return null;
    var tr = exact(key, el);
    if (tr != null) return tr;
    // Textos con cifras variables ("41 productos", "En stock (12)"): la clave usa {n}
    var nums = key.match(/\d+/g);
    if (nums) {
      tr = exact(key.replace(/\d+/g, '{n}'), el);
      if (tr != null) { var i = 0; return tr.replace(/\{n\}/g, function () { return nums[i++] || ''; }); }
    }
    // Títulos de pestaña "Nombre | FEBRA"
    var bar = key.lastIndexOf(' | ');
    if (bar > 0) {
      var left = lookup(key.slice(0, bar), el);
      if (left != null) return left + key.slice(bar);
    }
    return null;
  }
  function translateText(node) {
    var es = ORIGINAL.has(node) ? ORIGINAL.get(node) : node.nodeValue;
    if (!ORIGINAL.has(node)) ORIGINAL.set(node, es);
    var tr = lang === 'es' ? null : lookup(es, node.parentElement);
    var out = tr == null ? es : es.replace(/^(\s*)[\s\S]*?(\s*)$/, function (m, a, b) { return a + tr + b; });
    if (node.nodeValue !== out) node.nodeValue = out;
  }
  function translateEl(el) {
    for (var i = 0; i < ATTRS.length; i++) {
      var a = ATTRS[i];
      if (!el.hasAttribute || !el.hasAttribute(a)) continue;
      var k = 'data-es-' + a, cur = el.getAttribute(a);
      // si el script cambió el atributo después de traducirlo, ese valor es el nuevo original
      if (!el.hasAttribute(k) || (el.__tr && el.__tr[a] !== cur && el.getAttribute(k) !== cur)) el.setAttribute(k, cur);
      var es = el.getAttribute(k);
      var tr = lang === 'es' ? null : lookup(es, el);
      var out = tr == null ? es : tr;
      (el.__tr = el.__tr || {})[a] = out;
      if (cur !== out) el.setAttribute(a, out);
    }
  }
  /* Titulares con una parte resaltada, p. ej. "Distribuidores <span>autorizados</span>".
     Se traducen como frase completa (DICT.compuestos) para respetar el orden de cada idioma. */
  var INLINE = { SPAN: 1, STRONG: 1, B: 1, EM: 1 };
  function compoundParts(el) {
    var parts = [], sig = [], ok = false;
    for (var c = el.firstChild; c; c = c.nextSibling) {
      if (c.nodeType === 3) {
        var es = ORIGINAL.has(c) ? ORIGINAL.get(c) : c.nodeValue;
        if (!norm(es)) continue;
        parts.push(c); sig.push(norm(es));
      } else if (c.nodeType === 1 && c.tagName === 'BR') {
        sig.push('|');
      } else if (c.nodeType === 1 && INLINE[c.tagName] && c.childNodes.length === 1 && c.firstChild.nodeType === 3) {
        var t = c.firstChild, v = ORIGINAL.has(t) ? ORIGINAL.get(t) : t.nodeValue;
        parts.push(t); sig.push('[' + norm(v) + ']'); ok = true;
      } else if (c.nodeType === 1) {
        return null;
      }
    }
    return ok && parts.length > 1 ? { nodes: parts, key: sig.join(' ') } : null;
  }
  function translateCompound(el, done) {
    var info = compoundParts(el);
    if (!info) return;
    var tr = DICT && DICT.compuestos && DICT.compuestos[info.key];
    if (lang !== 'es' && !tr) return;
    info.nodes.forEach(function (n, i) {
      if (!ORIGINAL.has(n)) ORIGINAL.set(n, n.nodeValue);
      var v = lang === 'es' ? ORIGINAL.get(n) : (tr[i] != null ? tr[i] : ORIGINAL.get(n));
      if (n.nodeValue !== v) n.nodeValue = v;
      done.add(n);
    });
  }
  function translate(root) {
    if (!root) return;
    if (root.nodeType === 3) { translateText(root); return; }
    if (root.nodeType !== 1 || root.closest('[data-noi18n]')) return;
    var done = new Set();
    [root].concat(Array.prototype.slice.call(root.querySelectorAll('h1,h2,h3,h4,p,span,a,button,div,li'))).forEach(function (el) {
      if (!el.closest('[data-noi18n]')) translateCompound(el, done);
    });
    translateEl(root);
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
      acceptNode: function (n) {
        if (n.nodeType === 1) return (n.tagName === 'SCRIPT' || n.tagName === 'STYLE' || n.hasAttribute('data-noi18n')) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
        return n.nodeValue.trim() && !done.has(n) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
      }
    });
    var n;
    while ((n = w.nextNode())) { if (n.nodeType === 3) translateText(n); else translateEl(n); }
  }
  var TITLE_ES = document.title;
  function translateTitle() {
    var t = lang === 'es' ? null : lookup(TITLE_ES, null);
    document.title = t == null ? TITLE_ES : t;
  }
  // Todo lo que aparece después (catálogos, modales, pestañas, avisos) se traduce solo.
  var mo = new MutationObserver(function (list) {
    if (lang === 'es' || !DICT) return;
    list.forEach(function (m) {
      if (m.type === 'attributes') { translateEl(m.target); return; }
      m.addedNodes.forEach(function (n) {
        if (n.nodeType === 3) { if (n.parentElement && !n.parentElement.closest('[data-noi18n]')) { translateText(n); var p = n.parentElement; if (p) translate(p); } }
        else if (n.nodeType === 1) translate(n.parentElement && compoundParts(n.parentElement) ? n.parentElement : n);
      });
    });
  });
  mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['placeholder', 'title', 'alt', 'aria-label'] });
  function swapLangButton() {
    var btn = $('[data-lang-toggle]');
    var nb = fromTpl('template[data-lang-btn="' + lang + '"]');
    if (btn && nb) {
      nb.setAttribute('data-lang-toggle', '');
      nb.setAttribute('data-noi18n', '');
      btn.replaceWith(nb);
    }
  }
  function setLang(code, save) {
    lang = code;
    if (save) { try { localStorage.setItem(LANG_KEY, code); } catch (e) {} }
    document.documentElement.lang = code === 'zh' ? 'zh-CN' : code;
    var go = function () {
      DICT = window.FEBRA_I18N && window.FEBRA_I18N[code] || null;
      swapLangButton();
      translate(document.body);
      translateTitle();
      document.dispatchEvent(new CustomEvent('febra:lang', { detail: code }));
    };
    if (code === 'es' || (window.FEBRA_I18N && window.FEBRA_I18N[code])) go();
    else loadScript(ROOT + 'assets/i18n/' + code + '.js').then(go, go);
  }
  window.FEBRA.lang = function () { return lang; };
  window.FEBRA.translate = translate;

  // Menú de idiomas
  document.addEventListener('click', function (e) {
    var root = $('[data-lang-root]');
    if (!root) return;
    var t = e.target.closest('[data-lang-toggle]');
    var open = $('.febra-pop', root);
    if (t) {
      if (open) { open.remove(); return; }
      var m = fromTpl('template[data-lang-menu="' + lang + '"]');
      if (!m) return;
      m.classList.add('febra-pop');
      m.setAttribute('data-noi18n', '');
      $$('button', m).forEach(function (b, i) { b.setAttribute('data-set-lang', (CFG.idiomas || [])[i] || 'es'); });
      root.appendChild(m);
      return;
    }
    var pick = e.target.closest('[data-set-lang]');
    if (pick) { setLang(pick.getAttribute('data-set-lang'), true); if (open) open.remove(); return; }
    if (open && !root.contains(e.target)) open.remove();
  });

  /* ------------------------------------------------------------------ 3. Animaciones de entrada */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      var el = en.target;
      io.unobserve(el);
      el.style.opacity = '';
      el.style.transform = '';
    });
  }, { rootMargin: '0px 0px -8% 0px' }) : null;
  function prepReveal(scope) {
    if (!io) return;
    $$('[data-rv]', scope).concat(scope.hasAttribute && scope.hasAttribute('data-rv') ? [scope] : []).forEach(function (el) {
      if (el.__rv) return;
      el.__rv = true;
      var sib = Array.prototype.indexOf.call(el.parentNode.children, el);
      el.classList.add('febra-rv');
      el.style.transitionDelay = Math.min(sib * 0.06, 0.4) + 's';
      el.style.opacity = '0';
      var tr = el.getAttribute('data-rv');
      if (tr && tr !== 'none') el.style.transform = tr;
      io.observe(el);
    });
  }

  /* ------------------------------------------------------------------ 4. Componentes con estados
     Cada estado del original (diapositiva, pestaña, año) se guardó como <template>.
     Los botones con data-snap-go="N" muestran el estado N. */
  var SNAP = {};   // nombre -> {initial, auto, timer}
  function snapRoot(name) { return $('[data-snap="' + name + '"]'); }
  function snapGo(name, state) {
    var cur = snapRoot(name);
    if (!cur) return;
    var info = SNAP[name];
    var next = state === 0 ? info.initial.cloneNode(true) : fromTpl('template[data-snap-tpl="' + name + '"][data-state="' + state + '"]');
    if (!next) return;
    cur.replaceWith(next);
    afterInsert(next);
    if (info.auto) startAuto(name);
  }
  function startAuto(name) {
    var info = SNAP[name];
    clearTimeout(info.timer);
    var root = snapRoot(name);
    var bar = root && $('[data-snap-progress]', root);
    if (bar) {
      bar.style.transitionDuration = '0ms'; bar.style.width = '0%';
      void bar.offsetWidth;
      bar.style.transitionDuration = info.auto + 'ms'; bar.style.width = '100%';
    }
    info.timer = setTimeout(function () {
      var r = snapRoot(name);
      var nxt = r && $('[data-snap-next]', r);
      if (nxt) snapGo(name, +nxt.getAttribute('data-snap-go'));
    }, info.auto);
  }
  function initSnaps() {
    $$('[data-snap]').forEach(function (root) {
      var name = root.getAttribute('data-snap');
      SNAP[name] = { initial: root.cloneNode(true), auto: +(root.getAttribute('data-snap-auto') || 0) };
      if (SNAP[name].auto && CFG.sliderMs) SNAP[name].auto = CFG.sliderMs;
      var param = root.getAttribute('data-snap-param');
      if (param) {
        var map = JSON.parse(param), qs = new URLSearchParams(location.search);
        Object.keys(map).forEach(function (k) {
          var v = qs.get(k);
          if (v != null && map[k][v] != null && map[k][v] !== 0) snapGo(name, map[k][v]);
        });
      }
      if (SNAP[name].auto) startAuto(name);
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-snap-go]');
    if (!b) return;
    var root = b.closest('[data-snap]');
    if (!root) return;
    e.preventDefault();
    snapGo(root.getAttribute('data-snap'), +b.getAttribute('data-snap-go'));
  });

  /* ------------------------------------------------------------------ 5. Acordeones (preguntas frecuentes) */
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-acc] h3 > button[aria-controls]');
    if (!btn) return;
    var acc = btn.closest('[data-acc]');
    var item = btn.closest('h3').parentElement;
    var idx = Array.prototype.indexOf.call(acc.children, item);
    var key = acc.getAttribute('data-acc') + ':' + idx;
    if (item.getAttribute('data-state') === 'open') {
      var closed = item.__closed;
      if (closed) { item.replaceWith(closed); }
    } else {
      // como el original: solo una pregunta abierta a la vez
      Array.prototype.slice.call(acc.children).forEach(function (it) {
        if (it !== item && it.getAttribute('data-state') === 'open' && it.__closed) it.replaceWith(it.__closed);
      });
      var open = fromTpl('template[data-acc-open="' + key + '"]');
      if (!open) return;
      open.__closed = item;
      item.replaceWith(open);
      translate(open);
    }
  });

  /* ------------------------------------------------------------------ 6. Asistente FEBRA */
  // Respuestas predefinidas por tema. Cada tema reconoce palabras en los 6 idiomas y responde
  // en el idioma activo del sitio. Para cambiar un texto, edita la línea del idioma.
  var D = ROOT + 'distribuidores.html#solicitud', C = ROOT + 'catalogo.html', DL = ROOT + 'descargas.html', G = ROOT + 'soporte.html?tab=garantias';
  var ADDR = 'Av. Lago Chicancando 1138, Col. Popular 6 de Enero, Mexicali, B.C.';
  var BOT = [
    { re: /distribu|revend|mayoreo|socio|reseller|wholesale|partner|经销|批发|rivendit|ingrosso|revend|atacado|revendeur|grossiste/i, r: {
      es: 'Para ser **distribuidor FEBRA** llena la solicitud en la página de [Distribuidores](' + D + '). Nuestro equipo comercial te contactará para darle seguimiento.',
      en: 'To become a **FEBRA distributor**, fill out the application on our [Distributors](' + D + ') page. Our sales team will contact you to follow up.',
      zh: '如需成为 **FEBRA 经销商**，请在[经销商](' + D + ')页面填写申请，我们的销售团队会与您联系。',
      it: 'Per diventare **distributore FEBRA** compila la richiesta nella pagina [Distributori](' + D + '). Il nostro team commerciale ti contatterà.',
      pt: 'Para ser **distribuidor FEBRA**, preencha a solicitação na página de [Distribuidores](' + D + '). Nossa equipe comercial entrará em contato.',
      fr: 'Pour devenir **distributeur FEBRA**, remplissez la demande sur la page [Distributeurs](' + D + '). Notre équipe commerciale vous contactera.' } },
    { re: /precio|cotiz|costo|cu[aá]nto|price|quote|cost|how much|价格|报价|多少钱|prezz|preventiv|quanto|preç|orçament|cotaç|prix|devis|combien/i, r: {
      es: 'Los precios se cotizan de forma personalizada. En cada producto del [catálogo](' + C + ') encontrarás el botón **Cotizar por WhatsApp** para recibir precio y disponibilidad.',
      en: 'Prices are quoted individually. Every product in the [catalog](' + C + ') has a **Quote via WhatsApp** button to get price and availability.',
      zh: '价格按需单独报价。在[产品目录](' + C + ')中，每件产品都有 **通过 WhatsApp 询价** 按钮，可获取价格和库存。',
      it: 'I prezzi sono su preventivo. Ogni prodotto del [catalogo](' + C + ') ha il pulsante **Richiedi preventivo su WhatsApp** per ricevere prezzo e disponibilità.',
      pt: 'Os preços são cotados individualmente. Cada produto do [catálogo](' + C + ') tem o botão **Cotar pelo WhatsApp** para receber preço e disponibilidade.',
      fr: 'Les prix sont établis sur devis. Chaque produit du [catalogue](' + C + ') dispose d\'un bouton **Demander un devis sur WhatsApp** pour connaître le prix et la disponibilité.' } },
    { re: /cat[aá]logo|producto|herramienta|l[aá]mpara|guante|chaleco|gato|hidr[aá]ul|compresor|ilumina|catalog|product|tool|lamp|glove|vest|jack|产品|目录|工具|灯|手套|prodott|utensil|lampad|guant|produto|ferrament|luva|colete|produit|outil|gant|gilet/i, r: {
      es: 'Puedes ver todos nuestros productos en el [catálogo en línea](' + C + ') o descargar el [catálogo 2026](' + DL + ').',
      en: 'You can browse all our products in the [online catalog](' + C + ') or download the [2026 catalog](' + DL + ').',
      zh: '您可以在[在线目录](' + C + ')浏览全部产品，或下载[2026 年产品目录](' + DL + ')。',
      it: 'Puoi vedere tutti i nostri prodotti nel [catalogo online](' + C + ') o scaricare il [catalogo 2026](' + DL + ').',
      pt: 'Você pode ver todos os nossos produtos no [catálogo online](' + C + ') ou baixar o [catálogo 2026](' + DL + ').',
      fr: 'Vous pouvez consulter tous nos produits dans le [catalogue en ligne](' + C + ') ou télécharger le [catalogue 2026](' + DL + ').' } },
    { re: /env[ií]o|entrega|paqueter|ship|deliver|配送|发货|快递|spedizion|consegna|envio|frete|livraison|exp[eé]di/i, r: {
      es: 'Realizamos envíos a todo México. Escríbenos por WhatsApp con tu ciudad para confirmarte tiempos y costos de entrega.',
      en: 'We ship throughout Mexico. Message us on WhatsApp with your city and we\'ll confirm delivery times and costs.',
      zh: '我们可配送至墨西哥全国。请通过 WhatsApp 告诉我们您所在的城市，我们会确认配送时间和费用。',
      it: 'Spediamo in tutto il Messico. Scrivici su WhatsApp indicando la tua città e ti confermeremo tempi e costi di consegna.',
      pt: 'Enviamos para todo o México. Fale conosco pelo WhatsApp com sua cidade para confirmarmos prazos e custos de entrega.',
      fr: 'Nous livrons dans tout le Mexique. Écrivez-nous sur WhatsApp en indiquant votre ville pour connaître les délais et frais de livraison.' } },
    { re: /factur|invoice|发票|fattur|nota fiscal/i, r: {
      es: 'Sí, emitimos factura. Al cotizar comparte tus datos fiscales con tu ejecutivo.',
      en: 'Yes, we issue invoices. Share your tax details with your account executive when you request a quote.',
      zh: '可以，我们开具发票。询价时请将您的税务信息提供给客户经理。',
      it: 'Sì, emettiamo fattura. Al momento del preventivo comunica i tuoi dati fiscali al tuo referente.',
      pt: 'Sim, emitimos nota fiscal. Ao cotar, informe seus dados fiscais ao seu executivo.',
      fr: 'Oui, nous émettons des factures. Lors de votre demande de devis, communiquez vos informations fiscales à votre conseiller.' } },
    { re: /garant|devoluc|falla|defect|warrant|return|broken|保修|退货|故障|reso|guast|devolu|defeito|retour|panne|d[ée]faut/i, r: {
      es: 'Puedes reportar una garantía en [Soporte → Garantías](' + G + '). Te contactamos en menos de 24 horas.',
      en: 'You can file a warranty claim in [Support → Warranties](' + G + '). We\'ll contact you within 24 hours.',
      zh: '您可以在[支持 → 保修](' + G + ')提交保修申请，我们会在 24 小时内联系您。',
      it: 'Puoi segnalare una garanzia in [Assistenza → Garanzie](' + G + '). Ti contatteremo entro 24 ore.',
      pt: 'Você pode acionar a garantia em [Suporte → Garantias](' + G + '). Entraremos em contato em menos de 24 horas.',
      fr: 'Vous pouvez signaler une garantie dans [Support → Garanties](' + G + '). Nous vous contactons sous 24 heures.' } },
    { re: /horario|direcci|ubicaci|d[oó]nde|tel[eé]fono|contact|hour|address|where|phone|location|地址|电话|营业|联系|orari|indirizz|dove|telefon|endere|onde|adresse|o[uù] |horaire|t[ée]l[ée]phone/i, r: {
      es: 'Estamos en ' + ADDR + ' Horario: lunes a viernes 8:00 am – 5:00 pm, sábados 9:00 am – 1:00 pm. Tel. 686 714 2463.',
      en: 'We are at ' + ADDR + ' Hours: Monday to Friday 8:00 am – 5:00 pm, Saturday 9:00 am – 1:00 pm. Phone 686 714 2463.',
      zh: '我们的地址：' + ADDR + '。营业时间：周一至周五 8:00–17:00，周六 9:00–13:00。电话 686 714 2463。',
      it: 'Siamo in ' + ADDR + ' Orari: lunedì-venerdì 8:00–17:00, sabato 9:00–13:00. Tel. 686 714 2463.',
      pt: 'Estamos na ' + ADDR + ' Horário: segunda a sexta 8h – 17h, sábado 9h – 13h. Tel. 686 714 2463.',
      fr: 'Nous sommes au ' + ADDR + ' Horaires : du lundi au vendredi 8 h – 17 h, le samedi 9 h – 13 h. Tél. 686 714 2463.' } }
  ];
  var BOT_TXT = {
    fallback: { es: 'Gracias por tu mensaje. Un asesor de FEBRA puede ayudarte con eso directamente.', en: 'Thanks for your message. A FEBRA advisor can help you with that directly.', zh: '感谢您的留言。FEBRA 顾问可以直接为您解答。', it: 'Grazie per il tuo messaggio. Un consulente FEBRA può aiutarti direttamente.', pt: 'Obrigado pela sua mensagem. Um consultor da FEBRA pode ajudar você diretamente.', fr: 'Merci pour votre message. Un conseiller FEBRA peut vous aider directement.' },
    whatsapp: { es: 'Continuar por WhatsApp →', en: 'Continue on WhatsApp →', zh: '通过 WhatsApp 继续 →', it: 'Continua su WhatsApp →', pt: 'Continuar pelo WhatsApp →', fr: 'Continuer sur WhatsApp →' },
    error: { es: 'No pude responder en este momento. Escríbenos por [WhatsApp](' + wa(CFG.whatsapp) + ').', en: 'I couldn\'t reply right now. Message us on [WhatsApp](' + wa(CFG.whatsapp) + ').', zh: '暂时无法回复，请通过 [WhatsApp](' + wa(CFG.whatsapp) + ') 联系我们。', it: 'Al momento non riesco a rispondere. Scrivici su [WhatsApp](' + wa(CFG.whatsapp) + ').', pt: 'Não consegui responder agora. Fale conosco pelo [WhatsApp](' + wa(CFG.whatsapp) + ').', fr: 'Je ne peux pas répondre pour le moment. Écrivez-nous sur [WhatsApp](' + wa(CFG.whatsapp) + ').' }
  };
  function botT(map) { return map[lang] || map.es; }
  function md(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2" class="underline">$1</a>')
      .split(/\n{2,}/).map(function (p) { return '<p>' + p.replace(/\n/g, '<br>') + '</p>'; }).join('');
  }
  function bubble(list, role, html) {
    var row = document.createElement('div');
    row.setAttribute('data-noi18n', '');
    row.className = 'flex ' + (role === 'user' ? 'justify-end' : 'justify-start');
    var b = document.createElement('div');
    b.className = 'max-w-[85%] rounded-2xl px-3 py-2 text-sm ' + (role === 'user'
      ? 'bg-primary text-primary-foreground rounded-br-md'
      : 'bg-secondary text-secondary-foreground rounded-bl-md');
    if (role === 'user') { var p = document.createElement('p'); p.textContent = html; b.appendChild(p); }
    else b.innerHTML = '<div class="prose prose-sm max-w-none [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">' + html + '</div>';
    row.appendChild(b); list.appendChild(row); list.scrollTop = list.scrollHeight;
    return row;
  }
  function botReply(text, history) {
    if (CFG.assistantEndpoint) {
      return fetch(CFG.assistantEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mensaje: text, historial: history }) })
        .then(function (r) { return r.json(); }).then(function (d) { return md(d.respuesta || ''); });
    }
    var hit = BOT.filter(function (r) { return r.re.test(text); })[0];
    var link = wa(CFG.whatsapp, text);
    var base = md(hit ? botT(hit.r) : botT(BOT_TXT.fallback));
    return Promise.resolve(base + '<p><a href="' + link + '" target="_blank" rel="noopener" class="underline font-semibold">' + botT(BOT_TXT.whatsapp) + '</a></p>');
  }
  var history = [];
  function toggleAssistant(force) {
    var panel = $('[data-assistant-live]');
    var open = force != null ? force : !panel;
    var fb = $('[data-float]');
    if (!open) {
      if (panel) panel.remove();
      if (fb && fb.__closed) { fb.replaceWith(fb.__closed); }
      return;
    }
    if (panel) return;
    panel = fromTpl('template[data-assistant-panel]');
    panel.setAttribute('data-assistant-live', '');
    panel.classList.add('febra-panel-in');
    document.body.appendChild(panel);
    translate(panel);
    var head = panel.firstElementChild;
    var close = head && $('button', head);
    if (close) close.addEventListener('click', function () { toggleAssistant(false); });
    var list = panel.children[1];
    var form = $('form', panel), input = $('input', panel), send = $('button[type="submit"]', panel);
    if (send) send.disabled = true;
    input.addEventListener('input', function () { send.disabled = !input.value.trim(); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var text = input.value.trim();
      if (!text) return;
      input.value = ''; send.disabled = true;
      bubble(list, 'user', text);
      history.push({ role: 'user', content: text });
      var wait = bubble(list, 'assistant', '<svg class="w-4 h-4 animate-spin text-muted-foreground" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>');
      botReply(text, history).then(function (html) {
        wait.remove(); bubble(list, 'assistant', html);
        history.push({ role: 'assistant', content: html });
      }, function () { wait.remove(); bubble(list, 'assistant', md(botT(BOT_TXT.error))); });
    });
    if (fb) {
      var x = fromTpl('template[data-float-open]');
      if (x) { x.setAttribute('data-assistant-toggle', ''); x.setAttribute('data-float', ''); x.__closed = fb; fb.replaceWith(x); }
    }
    input.focus();
  }
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-assistant-toggle]')) { e.preventDefault(); toggleAssistant(); }
  });

  /* ------------------------------------------------------------------ 7. Menú móvil */
  function closeMobile() { $$('[data-mmenu-live]').forEach(function (n) { n.remove(); }); document.body.style.overflow = ''; }
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-mmenu-open]')) {
      var ov = fromTpl('template[data-mmenu-overlay]'), pn = fromTpl('template[data-mmenu-panel]');
      if (!ov || !pn) return;
      ov.setAttribute('data-mmenu-live', ''); pn.setAttribute('data-mmenu-live', '');
      ov.classList.add('febra-fade-in'); pn.classList.add('febra-slide-in');
      var h = $('header');
      h.after(ov); ov.after(pn);
      translate(pn);
      ov.addEventListener('click', closeMobile);
      var x = $('button', pn.firstElementChild);
      if (x) x.addEventListener('click', closeMobile);
      // secciones: cada una se abre/cierra por separado, como en el original
      var box = $('.pt-1', pn);
      box.addEventListener('click', function (ev) {
        if (ev.target.closest('a')) { closeMobile(); return; }
        var b = ev.target.closest('.pt-1 > div > button');
        if (!b) return;
        var wrap = b.parentElement, i = Array.prototype.indexOf.call(box.children, wrap);
        if (wrap.__closed) { wrap.replaceWith(wrap.__closed); return; }
        var open = fromTpl('template[data-mmenu-sub="' + i + '"]');
        if (open) { open.__closed = wrap; wrap.replaceWith(open); translate(open); }
      });
      $$('a', pn).forEach(function (a) { a.addEventListener('click', closeMobile); });
    }
  });

  /* ------------------------------------------------------------------ 8. Acciones */
  function applyLogin(scope) {
    $$('[data-login]', scope).forEach(function (el) { if (el.tagName === 'A') el.href = CFG.loginUrl; });
  }
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-open],[data-scroll],[data-login]');
    if (!el) return;
    if (el.hasAttribute('data-open')) { e.preventDefault(); window.open(el.getAttribute('data-open'), '_blank', 'noopener'); }
    else if (el.hasAttribute('data-scroll')) {
      var t = $(el.getAttribute('data-scroll'));
      if (t) { e.preventDefault(); t.scrollIntoView({ behavior: 'smooth' }); }
    } else if (el.hasAttribute('data-login') && el.tagName !== 'A') { location.href = CFG.loginUrl; }
  });

  /* ------------------------------------------------------------------ 9. Formularios */
  var FORMS = {
    distribuidores: {
      fields: ['nombre_completo', 'empresa', 'ciudad', 'estado', 'pais', 'telefono', 'email', 'giro', 'canales_venta', 'volumen_estimado', 'comentarios'],
      asunto: 'Nueva solicitud de distribuidor',
      ok: function (form) {
        var root = form.closest('main > div');
        var box = document.createElement('div');
        box.className = 'min-h-screen bg-zinc-950 flex items-center justify-center px-4';
        box.innerHTML = '<div class="max-w-lg w-full text-center bg-zinc-900 border border-white/8 p-12 febra-modal-in"><div class="w-20 h-20 bg-green-500/10 border border-green-500/20 flex items-center justify-center mx-auto mb-6">' + CHECK('w-10 h-10 text-green-400') + '</div><h1 class="text-3xl font-black text-white mb-4">Solicitud recibida</h1><p class="text-white/55 leading-relaxed">Hemos recibido tu solicitud correctamente. Nuestro equipo comercial la revisará y se pondrá en contacto contigo a la brevedad para dar continuidad al proceso.</p><div class="mt-8 pt-6 border-t border-white/8 text-xs text-white/25 font-bold uppercase tracking-widest">FEBRA · Red de distribuidores</div></div>';
        root.replaceWith(box); translate(box); window.scrollTo(0, 0);
        toast(lang === 'es' ? 'Solicitud enviada correctamente' : (lookup('Solicitud enviada correctamente') || 'OK'));
      }
    },
    garantia: {
      fields: ['nombre', 'telefono', 'correo', 'producto_sku', 'descripcion', 'imagen'],
      asunto: 'Nuevo reporte de garantía',
      ok: function (form) {
        var grid = form.closest('.grid') || form;
        var box = document.createElement('div');
        box.className = 'max-w-lg mx-auto bg-zinc-900 border border-white/8 p-12 text-center febra-modal-in';
        box.innerHTML = '<div class="w-16 h-16 bg-green-500/10 border border-green-500/20 flex items-center justify-center mx-auto mb-5">' + CHECK('w-8 h-8 text-green-400') + '</div><h3 class="text-2xl font-black text-white mb-3">Reporte enviado</h3><p class="text-white/55 text-sm leading-relaxed">Tu reporte fue registrado. Un ejecutivo te contactará en 24 horas.</p><button class="inline-flex items-center justify-center whitespace-nowrap transition-colors mt-6 gap-2 bg-primary text-primary-foreground hover:bg-yellow-400 font-black text-xs uppercase tracking-widest rounded-none h-9 px-6" data-snap-go="1">Enviar otro reporte</button>';
        grid.replaceWith(box); translate(box);
      }
    }
  };
  function CHECK(cls) { return '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-check-big ' + cls + '"><path d="M21.801 10A10 10 0 1 1 17 3.335"></path><path d="m9 11 3 3L22 4"></path></svg>'; }

  function prepForms(scope) {
    $$('form[data-form]', scope).forEach(function (form) {
      if (form.__ready) return;
      form.__ready = true;
      var spec = FORMS[form.getAttribute('data-form')];
      if (!spec) return;
      // nombres de campo en el orden del formulario original
      var ctrls = $$('input, textarea, button[role="combobox"]', form);
      ctrls.forEach(function (c, i) { if (spec.fields[i] && !c.name) c.setAttribute('data-name', spec.fields[i]); if (c.name === '' && c.tagName !== 'BUTTON') c.name = spec.fields[i]; });
      // combobox (selector de Radix) -> <select> nativo invisible encima del botón original
      $$('button[role="combobox"]', form).forEach(function (b) {
        var opts = ['1–50 unidades', '51–200 unidades', '201–500 unidades', '501–1,000 unidades', '1,000+ unidades'];
        var sel = document.createElement('select');
        sel.className = 'febra-native-select';
        sel.name = b.getAttribute('data-name') || 'volumen_estimado';
        sel.innerHTML = '<option value="" disabled selected></option>' + opts.map(function (o) { return '<option>' + o + '</option>'; }).join('');
        b.parentElement.style.position = 'relative';
        b.after(sel);
        b.tabIndex = -1;
        sel.addEventListener('change', function () {
          var span = $('span', b);
          if (span) { span.textContent = sel.value; span.removeAttribute('data-placeholder'); span.style.pointerEvents = 'none'; }
        });
      });
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var fd = new FormData(form);
        fd.append('_formulario', form.getAttribute('data-form'));
        fd.append('_asunto', spec.asunto);
        var btn = $('button[type="submit"]', form);
        if (btn) btn.disabled = true;
        var resumen = spec.asunto + '\n' + Array.from(fd.entries()).filter(function (p) { return p[0][0] !== '_' && typeof p[1] === 'string' && p[1]; }).map(function (p) { return '• ' + p[0].replace(/_/g, ' ') + ': ' + p[1]; }).join('\n');
        var done = function () { spec.ok(form); };
        if (!CFG.formEndpoint) { window.open(wa(CFG.whatsapp, resumen), '_blank', 'noopener'); done(); return; }
        var ep = /^https?:/.test(CFG.formEndpoint) ? CFG.formEndpoint : ROOT + CFG.formEndpoint;
        fetch(ep, { method: 'POST', body: fd, headers: { 'Accept': 'application/json' } })
          .then(function (r) { if (!r.ok) throw new Error(r.status); done(); })
          .catch(function () {
            if (btn) btn.disabled = false;
            toast('No se pudo enviar. Te abrimos WhatsApp para completar tu solicitud.', true);
            window.open(wa(CFG.whatsapp, resumen), '_blank', 'noopener');
          });
      });
    });
  }

  /* ------------------------------------------------------------------ 10. Mapa (Leaflet, igual que el original) */
  var HQ = { lat: 32.6251, lng: -115.4734, nombre: 'FEBRA – Oficinas / HQ', tipo: 'HQ · Oficinas Centrales',
    direccion: 'Av. Lago Chicancando 1138, Col. Popular 6 de Enero, C.P. 21330, Mexicali, B.C.',
    url: 'https://www.google.com/maps/search/?api=1&query=Av.+Lago+Chicancando+1138+Mexicali+BC+Mexico' };
  var MAP = null, MARK = null;
  function initMap(scope) {
    var el = $('[data-leaflet-map]', scope);
    if (!el || el.__map) return;
    el.__map = true;
    var V = ROOT + 'assets/vendor/leaflet/';
    loadCss(V + 'leaflet.css');
    (window.L ? Promise.resolve() : loadScript(V + 'leaflet.js')).then(function () {
      var L = window.L;
      MAP = L.map(el, { center: [HQ.lat, HQ.lng], zoom: 15, scrollWheelZoom: false });
      L.tileLayer('https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}', { attribution: '© <a href="https://www.google.com/maps">Google Maps</a>', maxZoom: 20 }).addTo(MAP);
      var icon = L.icon({ iconUrl: V + 'marker-icon-gold.png', shadowUrl: V + 'marker-shadow.png', iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41] });
      MARK = L.marker([HQ.lat, HQ.lng], { icon: icon }).addTo(MAP).bindPopup(
        '<div style="min-width:180px"><p style="font-weight:900;font-size:13px;margin-bottom:4px">' + HQ.nombre + '</p><p style="font-size:11px;color:#888;margin-bottom:6px">' + HQ.tipo + '</p><p style="font-size:11px;margin-bottom:8px">' + HQ.direccion + '</p><a href="' + HQ.url + '" target="_blank" rel="noopener noreferrer" style="font-size:11px;color:#d4a800;font-weight:700">Ver en Google Maps →</a></div>');
    });
  }
  document.addEventListener('click', function (e) {
    var c = e.target.closest('[data-map-fly]');
    if (!c || e.target.closest('a') || !MAP) return;
    MAP.flyTo([HQ.lat, HQ.lng], 15, { duration: 1.2 });
    setTimeout(function () { MARK && MARK.openPopup(); }, 1300);
  });

  /* ------------------------------------------------------------------ 11. Catálogos */
  function initCatalog() {
    var c = $('[data-catalog]');
    if (!c) return;
    loadScript(ROOT + 'assets/js/catalogo.js').then(function () { window.FEBRA_CATALOGO && window.FEBRA_CATALOGO(c); });
  }

  /* ------------------------------------------------------------------ Arranque */
  function afterInsert(node) {
    prepReveal(node);
    prepForms(node);
    initMap(node);
    applyLogin(node);
    if (lang !== 'es') translate(node);
  }
  window.FEBRA.afterInsert = afterInsert;
  function boot() {
    prepReveal(document);
    initSnaps();
    prepForms(document);
    initMap(document);
    applyLogin(document);
    initCatalog();
    if (lang !== 'es') setLang(lang, false);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
