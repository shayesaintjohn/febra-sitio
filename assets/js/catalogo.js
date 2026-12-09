/* ==========================================================================
   FEBRA — catálogos dinámicos (reemplazo en JS simple de los componentes React).
     · catalogo.html            → datos en data/productos.js
     · fichas-de-producto.html  → datos en data/fichas.js
   Las clases CSS son exactamente las del sitio original.
   ========================================================================== */
(function () {
  'use strict';
  var F = window.FEBRA, CFG = window.FEBRA_CONFIG || {}, ROOT = F.root;
  var ICONS = {"search": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"__C__\"><circle cx=\"11\" cy=\"11\" r=\"8\"></circle><path d=\"m21 21-4.3-4.3\"></path></svg>", "x": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"__C__\"><path d=\"M18 6 6 18\"></path><path d=\"m6 6 12 12\"></path></svg>", "package": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"__C__\"><path d=\"M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z\"></path><path d=\"M12 22V12\"></path><polyline points=\"3.29 7 12 12 20.71 7\"></polyline><path d=\"m7.5 4.27 9 5.15\"></path></svg>", "shopping-cart": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"__C__\"><circle cx=\"8\" cy=\"21\" r=\"1\"></circle><circle cx=\"19\" cy=\"21\" r=\"1\"></circle><path d=\"M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12\"></path></svg>", "arrow-right": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"__C__\"><path d=\"M5 12h14\"></path><path d=\"m12 5 7 7-7 7\"></path></svg>", "chevron-right": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"__C__\"><path d=\"m9 18 6-6-6-6\"></path></svg>", "eye": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"__C__\"><path d=\"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0\"></path><circle cx=\"12\" cy=\"12\" r=\"3\"></circle></svg>", "message-circle": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"__C__\"><path d=\"M7.9 20A9 9 0 1 0 4 16.1L2 22Z\"></path></svg>", "globe": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"__C__\"><circle cx=\"12\" cy=\"12\" r=\"10\"></circle><path d=\"M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20\"></path><path d=\"M2 12h20\"></path></svg>", "dollar-sign": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"__C__\"><line x1=\"12\" x2=\"12\" y1=\"2\" y2=\"22\"></line><path d=\"M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6\"></path></svg>", "download": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"__C__\"><path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\"></path><polyline points=\"7 10 12 15 17 10\"></polyline><line x1=\"12\" x2=\"12\" y1=\"15\" y2=\"3\"></line></svg>"};
  function icon(name, cls) { return (ICONS[name] || '').replace('__C__', 'lucide lucide-' + name + ' ' + (cls || '')); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function waCotizar(nombre) {
    return 'https://wa.me/' + CFG.whatsappCotizar + '?text=' + encodeURIComponent('Hola, estoy interesado en cotizar este producto sobre pedido: ' + nombre + '. ¿Me pueden apoyar con disponibilidad, tiempo de entrega y precio?');
  }
  function appear(i, step, max) { return ' style="animation: febra-card .35s ease-out both; animation-delay:' + Math.min(i * step, max) + 's"'; }
  function noPrice(p, price) { return (p && p.ocultar_precio) || price == null || price === '' || price === 0 || (typeof price === 'number' && isNaN(price)); }

  /* ======================================================================
     A) Catálogo en línea (catalogo.html)
     ====================================================================== */
  var EMOJI = { 'Iluminación': '💡', 'Herramientas de mano': '🔧', 'Maletines': '🧰', 'Power tools': '⚡', 'Zona hidráulica': '🔩', 'Seguridad': '🦺' };
  var PILL_ON = 'bg-primary text-primary-foreground';
  var PILL_OFF = 'bg-zinc-800 text-white/50 hover:text-white hover:bg-zinc-700 border border-white/10';
  var BTN_OFF = 'bg-zinc-900 text-white/40 hover:text-white border border-white/10';

  function catalogMain(root) {
    var D = window.FEBRA_DATOS, P = D.productos, C = D.categorias;
    var st = { q: '', cat: 'all', unidad: 'all', stock: 'all', tipo: 'all', modal: null };
    var qs = new URLSearchParams(location.search).get('cat');
    if (qs) {
      var hit = C.filter(function (c) { return c.slug === qs || (c.nombre || '').toLowerCase().indexOf(qs) >= 0; })[0];
      if (hit) st.cat = hit.id;
    }
    var pillsBar = root.children[1], body = root.children[2];
    var row1 = body.children[0], search = row1.children[0], btnBox = row1.children[1];
    var input = search.querySelector('input');
    input.value = '';
    input.addEventListener('input', function () { st.q = input.value; render(); });

    function tipos() {
      var src = st.cat === 'all' ? P : P.filter(function (p) { return p.categoria_id === st.cat; });
      var s = {}; src.forEach(function (p) { if (p.tipo_producto) s[p.tipo_producto] = 1; });
      return Object.keys(s).sort(function (a, b) { return a.localeCompare(b); });
    }
    function list() {
      var q = st.q.toLowerCase();
      return P.filter(function (p) {
        return (!st.q || (p.nombre || '').toLowerCase().indexOf(q) >= 0 || (p.sku || '').toLowerCase().indexOf(q) >= 0) &&
          (st.cat === 'all' || p.categoria_id === st.cat) && (st.tipo === 'all' || p.tipo_producto === st.tipo) &&
          (st.unidad === 'all' || p.unidad_venta === st.unidad) &&
          (st.stock === 'all' || (st.stock === 'disponible' ? p.stock > 0 : p.stock <= 0));
      });
    }
    function card(p, i) {
      var price = p.precio_retail, quote = noPrice(p, price);
      return '<div' + appear(i, 0.04, 0.4) + '><div class="group bg-zinc-900 border border-white/8 hover:border-primary/50 transition-all duration-300 flex flex-col relative overflow-hidden">' +
        '<div class="relative bg-zinc-800 aspect-square overflow-hidden cursor-pointer" data-qv="' + esc(p.id) + '">' +
        (p.imagen ? '<img src="' + ROOT + esc(p.imagen) + '" alt="' + esc(p.nombre) + '" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500">'
          : '<div class="w-full h-full flex items-center justify-center">' + icon('package', 'w-10 h-10 text-white/10') + '</div>') +
        (p.stock <= 0 ? '<div class="absolute inset-0 bg-black/60 flex items-center justify-center"><span class="text-[10px] font-black uppercase tracking-widest text-white/60">Agotado</span></div>' : '') +
        '<div class="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center"><span class="text-[10px] font-black uppercase tracking-widest text-white bg-primary px-3 py-1.5">Vista rápida</span></div></div>' +
        '<div class="p-3 flex flex-col flex-1 gap-1.5"><p class="text-[9px] font-black uppercase tracking-widest text-white/30">' + esc(p.sku) + '</p>' +
        '<p class="text-xs font-black text-white leading-tight line-clamp-2">' + esc(p.nombre) + '</p>' +
        '<div class="flex items-center justify-between mt-auto pt-2 border-t border-white/8">' +
        (quote ? '<p class="text-sm font-black text-primary uppercase">Cotizar</p>' : '<p class="text-sm font-black text-primary">$' + Number(price).toLocaleString('es-MX') + '</p>') +
        '<button' + (p.stock <= 0 || quote ? ' disabled=""' : '') + ' class="p-1.5 bg-primary/15 hover:bg-primary text-primary hover:text-primary-foreground transition-all duration-200 disabled:opacity-40">' + icon('search', 'w-3.5 h-3.5') + '</button></div></div></div></div>';
    }
    function modal(p) {
      var price = p.precio_retail, quote = noPrice(p, price);
      var specs = p.especificaciones ? String(p.especificaciones).split('\n').filter(Boolean) : [];
      return '<div class="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 febra-fade-in" data-qv-close="">' +
        '<div class="bg-zinc-900 border border-white/10 max-w-2xl w-full max-h-[85vh] overflow-y-auto relative febra-modal-in" data-qv-box="">' +
        '<div class="h-[3px] bg-primary w-full"></div>' +
        '<button class="absolute top-4 right-4 z-10 p-1.5 bg-zinc-800 hover:bg-white/10 transition-colors text-white/60 hover:text-white" data-qv-close="">' + icon('x', 'w-4 h-4') + '</button>' +
        '<div class="grid grid-cols-1 md:grid-cols-2 gap-0"><div class="bg-zinc-800 h-64 md:h-auto flex items-center justify-center relative overflow-hidden">' +
        (p.imagen ? '<img src="' + ROOT + esc(p.imagen) + '" alt="' + esc(p.nombre) + '" class="w-full h-full object-cover">' : icon('package', 'w-20 h-20 text-white/10')) +
        '<div class="absolute bottom-3 left-3"><span class="text-[10px] font-black uppercase tracking-widest bg-primary text-primary-foreground px-2.5 py-1">' + esc(p.categoria_nombre || 'Producto') + '</span></div></div>' +
        '<div class="p-6 flex flex-col gap-4"><div><p class="text-[10px] font-black uppercase tracking-widest text-primary mb-1">SKU: ' + esc(p.sku) + '</p>' +
        '<h3 class="text-lg font-black text-white leading-tight mb-2">' + esc(p.nombre) + '</h3>' +
        (p.descripcion ? '<p class="text-sm text-white/50 leading-relaxed">' + esc(p.descripcion) + '</p>' : '') + '</div>' +
        '<div class="border-t border-white/8 pt-3"><p class="text-[10px] text-white/35 uppercase font-bold mb-0.5">Precio retail</p>' +
        (quote ? '<p class="text-2xl font-black text-primary uppercase">Cotizar</p>' : '<p class="text-2xl font-black text-primary">$' + Number(price).toLocaleString('es-MX') + '</p>') +
        '<p class="text-[10px] text-white/30 mt-0.5">por ' + esc(p.unidad_venta) + '</p></div>' +
        (specs.length ? '<div><p class="text-[10px] font-black uppercase tracking-widest text-white/35 mb-2">Especificaciones</p><ul class="space-y-1">' +
          specs.slice(0, 4).map(function (s) { return '<li class="flex items-center gap-2 text-xs text-white/55"><div class="w-1 h-1 rounded-full bg-primary shrink-0"></div>' + esc(s) + '</li>'; }).join('') + '</ul></div>' : '') +
        '<div class="inline-flex items-center rounded-md px-2.5 py-0.5 font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 shadow hover:bg-primary/80 w-fit text-xs ' +
        (p.stock > 0 ? 'bg-green-500/15 text-green-400 border-green-500/30' : 'bg-red-500/15 text-red-400 border-red-500/30') + ' border">' + (p.stock > 0 ? 'En stock (' + p.stock + ')' : 'Agotado') + '</div>' +
        '<div class="flex gap-2 mt-auto"><button' + (p.stock <= 0 || quote ? ' disabled=""' : '') + ' class="inline-flex items-center justify-center whitespace-nowrap focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 shadow h-9 px-4 py-2 flex-1 gap-2 bg-primary text-primary-foreground hover:bg-yellow-400 font-black text-xs uppercase tracking-widest rounded-none">' + icon('shopping-cart', 'w-3.5 h-3.5') + ' Agregar</button>' +
        '<a class="inline-flex items-center justify-center whitespace-nowrap font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border bg-background shadow-sm hover:bg-accent h-8 px-3 gap-1.5 border-white/15 text-white/50 hover:text-white hover:border-white/40 text-xs rounded-none" href="' + ROOT + esc(p.pagina) + '">Ver detalle ' + icon('arrow-right', 'w-3 h-3') + '</a>' +
        '</div></div></div></div></div>';
    }
    function render() {
      // barra de categorías
      var bar = pillsBar.firstElementChild;
      bar.innerHTML = '<button data-c="all" class="shrink-0 px-4 py-1.5 text-xs font-black uppercase tracking-widest transition-all ' + (st.cat === 'all' ? PILL_ON : PILL_OFF) + '">Todos</button>' +
        C.map(function (c) {
          return '<button data-c="' + esc(c.id) + '" class="shrink-0 flex items-center gap-1.5 px-4 py-1.5 text-xs font-black uppercase tracking-widest transition-all ' + (st.cat === c.id ? PILL_ON : PILL_OFF) + '">' + (EMOJI[c.nombre] ? '<span>' + EMOJI[c.nombre] + '</span>' : '') + esc(c.nombre) + '</button>';
        }).join('');
      // filtros de unidad / stock / limpiar
      var dirty = st.q || st.cat !== 'all' || st.tipo !== 'all' || st.unidad !== 'all' || st.stock !== 'all';
      btnBox.innerHTML = ['pieza', 'caja', 'paquete'].map(function (u) {
        return '<button data-u="' + u + '" class="px-3 h-9 text-xs font-bold uppercase tracking-wide transition-all ' + (st.unidad === u ? PILL_ON : BTN_OFF) + '">' + u + '</button>';
      }).join('') + '<button data-s="" class="px-3 h-9 text-xs font-bold uppercase tracking-wide transition-all ' + (st.stock === 'disponible' ? 'bg-green-600 text-white' : BTN_OFF) + '">En stock</button>' +
        (dirty ? '<button data-clear="" class="flex items-center gap-1 px-3 h-9 text-xs text-white/40 hover:text-white bg-zinc-900 border border-white/10 transition-colors">' + icon('x', 'w-3 h-3') + ' Limpiar</button>' : '');
      // tipos, contador y cuadrícula
      while (body.children.length > 1) body.removeChild(body.lastChild);
      var T = tipos(), L = list(), html = '';
      if (T.length) {
        html += '<div class="flex gap-2 flex-wrap mb-6 items-center"><span class="text-[10px] font-black uppercase tracking-widest text-white/30 mr-1">Tipo:</span>' +
          '<button data-t="all" class="px-3 h-8 text-[11px] font-black uppercase tracking-wide transition-all ' + (st.tipo === 'all' ? PILL_ON : BTN_OFF) + '">Todos</button>' +
          T.map(function (t) { return '<button data-t="' + esc(t) + '" class="px-3 h-8 text-[11px] font-bold uppercase tracking-wide transition-all ' + (st.tipo === t ? PILL_ON : 'bg-zinc-900 text-white/50 hover:text-white border border-white/10') + '">' + esc(t) + '</button>'; }).join('') + '</div>';
      }
      var cat = C.filter(function (c) { return c.id === st.cat; })[0];
      html += '<p class="text-xs text-white/30 font-bold uppercase tracking-widest mb-6">' + L.length + ' producto' + (L.length !== 1 ? 's' : '') + (st.cat !== 'all' ? '<span> · </span><span>' + esc(cat ? cat.nombre : '') + '</span>' : '') + '</p>';
      html += L.length ? '<div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">' + L.map(card).join('') + '</div>'
        : '<div class="text-center py-32">' + icon('package', 'w-16 h-16 text-white/10 mx-auto mb-4') + '<p class="text-lg font-black text-white/30 uppercase tracking-widest">Sin resultados</p><p class="text-sm text-white/20 mt-1">Intenta con otros filtros o términos de búsqueda</p></div>';
      body.insertAdjacentHTML('beforeend', html);
    }
    root.addEventListener('click', function (e) {
      var t = e.target.closest('button, [data-qv], [data-qv-close]');
      if (!t) return;
      if (t.hasAttribute('data-c')) { var c = t.getAttribute('data-c'); st.cat = (c === 'all' || st.cat === c) ? 'all' : c; st.tipo = 'all'; return render(); }
      if (t.hasAttribute('data-u')) { var u = t.getAttribute('data-u'); st.unidad = st.unidad === u ? 'all' : u; return render(); }
      if (t.hasAttribute('data-s')) { st.stock = st.stock === 'disponible' ? 'all' : 'disponible'; return render(); }
      if (t.hasAttribute('data-t')) { var ti = t.getAttribute('data-t'); st.tipo = ti === 'all' ? 'all' : (st.tipo === ti ? 'all' : ti); return render(); }
      if (t.hasAttribute('data-clear')) { st = { q: '', cat: 'all', unidad: 'all', stock: 'all', tipo: 'all' }; input.value = ''; return render(); }
      if (t.hasAttribute('data-qv')) {
        var p = P.filter(function (x) { return x.id === t.getAttribute('data-qv'); })[0];
        if (p) root.insertAdjacentHTML('beforeend', modal(p));
        return;
      }
      if (t.hasAttribute('data-qv-close') && (t.tagName === 'BUTTON' || !e.target.closest('[data-qv-box]'))) {
        var m = root.querySelector('.fixed.inset-0.bg-black\\/80'); if (m) m.remove();
      }
    });
    render();
  }

  /* ======================================================================
     B) Fichas de producto (fichas-de-producto.html)
     ====================================================================== */
  function catalogFichas(root) {
    var D = window.FEBRA_FICHAS, PR = D.productos, LF = D.familias, NL = D.textos, COL = D.colores, FX = D.tipoCambio;
    // el selector ES/EN propio de esta página arranca en inglés si el sitio está en inglés;
    // los demás idiomas se traducen con el diccionario general del sitio
    var st = { q: '', fam: 'all', sub: 'all', flags: [], modal: null, lang: F.lang && F.lang() === 'en' ? 'en' : 'es', cur: 'MXN', color: null, size: null, type: null };
    function money(v, from, to) {
      if (!v || v === 0) return null;
      if (to === 'USD' && from === 'MXN') return '$' + (v / FX).toFixed(2) + ' USD';
      if (to === 'MXN' && from === 'USD') return '$' + (v * FX).toLocaleString('es-MX', { minimumFractionDigits: 2 }) + ' MXN';
      return '$' + v.toLocaleString('es-MX', { minimumFractionDigits: 2 }) + ' ' + (from || 'MXN');
    }
    function badges(p) {
      var n = NL[st.lang], r = [];
      if (p.sobre_pedido) r.push(['📋', n.specialOrder, 'text-orange-400']);
      else if (p.stock > 0 || p.activo !== false) r.push(['✅', n.inStock, 'text-green-400']);
      if (p.mayoreo_disponible) r.push(['📦', n.wholesale, 'text-blue-400']);
      if (p.nuevo) r.push(['✨', n.new, 'text-primary']);
      if (p.destacado) r.push(['⭐', n.featured, 'text-amber-400']);
      if (p.en_promocion) r.push(['🏷️', n.promotion, 'text-red-400']);
      if (p.envio_disponible !== false) r.push(['🚚', n.shipping, 'text-white/40']);
      return '<div class="flex items-center gap-1.5 flex-wrap">' + r.map(function (b) { return '<span title="' + esc(b[1]) + '" class="text-sm cursor-default ' + b[2] + '">' + b[0] + '</span>'; }).join('') + '</div>';
    }
    function tags(p) {
      var n = NL[st.lang], r = [];
      if (p.nuevo) r.push([n.new, 'bg-primary text-primary-foreground']);
      if (p.en_promocion) r.push([n.promotion, 'bg-red-500 text-white']);
      if (p.destacado) r.push([n.featured, 'bg-amber-500 text-black']);
      return '<div class="flex flex-wrap gap-1 ">' + r.map(function (t) { return '<span class="text-[8px] font-black uppercase tracking-wider px-1.5 py-0.5 ' + t[1] + '">' + esc(t[0]) + '</span>'; }).join('') + '</div>';
    }
    function list() {
      var q = st.q.toLowerCase();
      return PR.filter(function (c) {
        var e = true;
        if (st.fam !== 'all') e = st.fam === 'Promociones' ? !!c.en_promocion : st.fam === 'Nuevos lanzamientos' ? !!c.nuevo : (c.familia === st.fam || c.categoria === st.fam);
        var s = st.sub === 'all' || c.subcategoria === st.sub || c.tipo_producto === st.sub;
        var a = !q || c.nombre.toLowerCase().indexOf(q) >= 0 || (c.sku || '').toLowerCase().indexOf(q) >= 0 || (c.descripcion || '').toLowerCase().indexOf(q) >= 0 || (c.subcategoria || '').toLowerCase().indexOf(q) >= 0;
        var f = st.flags.every(function (k) {
          return k === 'inStock' ? (!c.sobre_pedido && c.activo !== false) : k === 'sobre_pedido' ? !!c.sobre_pedido : k === 'nuevo' ? !!c.nuevo : k === 'destacado' ? !!c.destacado : k === 'en_promocion' ? !!c.en_promocion : k === 'mayoreo_disponible' ? !!c.mayoreo_disponible : true;
        });
        return e && s && a && f;
      });
    }
    function card(p, li) {
      var i = PR.indexOf(p);
      var n = NL[st.lang], so = p.sobre_pedido, price = money(p.precio_retail, p.moneda || 'MXN', st.cur), quote = !!p.ocultar_precio || !price;
      var img = p.imagen || p.imagen_url;
      return '<div class="group bg-zinc-900 border border-white/8 hover:border-primary/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10 flex flex-col"' + appear(li, 0.03, 0.35) + '>' +
        '<div class="relative bg-white aspect-square overflow-hidden cursor-pointer" data-open-ficha="' + i + '">' +
        (img ? '<img src="' + ROOT + esc(img) + '" alt="' + esc(p.nombre) + '" loading="lazy" class="w-full h-full object-contain p-3 group-hover:scale-105 transition-transform duration-500">' : '<div class="w-full h-full flex items-center justify-center bg-zinc-200"><span class="text-4xl opacity-30">📦</span></div>') +
        '<div class="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center"><div class="flex items-center gap-1.5 bg-primary text-primary-foreground text-[10px] font-black uppercase tracking-widest px-3 py-1.5">' + icon('eye', 'w-3 h-3') + ' ' + esc(n.viewDetails) + '</div></div>' +
        '<div class="absolute top-2 left-2">' + tags(p) + '</div>' +
        (so ? '<div class="absolute top-2 right-2"><span class="text-[8px] font-black uppercase tracking-wider bg-orange-500 text-white px-1.5 py-0.5">' + esc(n.specialOrder) + '</span></div>'
          : '<div class="absolute bottom-2 right-2"><span class="text-[8px] font-black uppercase tracking-wider bg-green-600 text-white px-1.5 py-0.5">' + esc(n.inStock) + '</span></div>') + '</div>' +
        '<div class="p-3 flex flex-col flex-1 gap-1.5"><p class="text-[9px] font-black uppercase tracking-widest text-primary">' + esc(p.sku) + '</p>' +
        '<p class="text-[11px] font-black text-white leading-tight line-clamp-2 cursor-pointer hover:text-primary transition-colors" data-open-ficha="' + i + '">' + esc(p.nombre) + '</p>' +
        '<p class="text-[9px] text-white/30 font-bold uppercase tracking-wide"><span>' + esc(p.familia || p.categoria || p.categoria_nombre) + '</span>' + ((p.tipo_producto || p.subcategoria) ? '<span> · </span><span>' + esc(p.tipo_producto || p.subcategoria) + '</span>' : '') + '</p>' +
        badges(p) +
        '<div class="mt-auto pt-2 border-t border-white/8">' + (so ? '<p class="text-[10px] text-orange-400 font-black uppercase">' + esc(n.requestQuote) + '</p>' : quote ? '<p class="text-sm font-black text-primary uppercase">' + esc(n.quote) + '</p>' : '<p class="text-sm font-black text-primary">' + price + '</p>') + '</div>' +
        '<div class="flex gap-1.5 mt-1.5"><button data-open-ficha="' + i + '" class="flex-1 text-[9px] font-black uppercase tracking-wide py-1.5 border border-white/15 text-white/60 hover:border-primary hover:text-primary transition-colors">' + esc(n.viewDetails) + '</button>' +
        '<a href="' + waCotizar(p.nombre) + '" target="_blank" rel="noopener noreferrer" class="flex items-center justify-center gap-1 text-[9px] font-black uppercase tracking-wide py-1.5 px-2 bg-green-600 hover:bg-green-500 text-white transition-colors" title="' + esc(n.quoteWhatsApp) + '">' + icon('message-circle', 'w-3 h-3') + '</a></div></div></div>';
    }
    function opts(p) {
      var v = p.variantes || {};
      return {
        sizes: v.tallas || p.tallas_disponibles || [],
        colors: v.colores || (p.colores_disponibles || []).map(function (c) { return { nombre: c, img: null }; }),
        types: v.tipos || p.tipos_disponibles || []
      };
    }
    function modal(p) {
      var n = NL[st.lang], o = opts(p), so = p.sobre_pedido, price = money(p.precio_retail, p.moneda || 'MXN', st.cur), quote = !!p.ocultar_precio || !price;
      var img = (st.color && st.color.img) || p.imagen || p.imagen_url;
      var specs = p.specs || (p.especificaciones ? [p.especificaciones] : []);
      var chip = function (on) { return 'px-3 py-1 text-xs font-black uppercase transition-all border ' + (on ? 'bg-primary text-primary-foreground border-primary' : 'bg-zinc-800 text-white/60 border-white/15 hover:border-white/40'); };
      return '<div class="fixed inset-0 z-[100] bg-black/85 flex items-center justify-center p-4" data-ficha-modal=""><div data-ficha-box="" class="bg-zinc-900 border border-white/10 w-full max-w-3xl max-h-[92vh] overflow-y-auto relative">' +
        '<div class="h-[3px] bg-primary"></div><button data-ficha-close="" class="absolute top-4 right-4 z-10 p-2 bg-zinc-800 hover:bg-zinc-700 text-white/60 hover:text-white transition-colors">' + icon('x', 'w-5 h-5') + '</button>' +
        '<div class="grid grid-cols-1 md:grid-cols-2 gap-0"><div class="bg-white flex items-center justify-center p-8 min-h-[280px]"><img src="' + ROOT + esc(img) + '" alt="' + esc(p.nombre) + '" class="max-h-72 max-w-full object-contain" loading="lazy"></div>' +
        '<div class="p-6 flex flex-col gap-4"><div class="flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-white/30"><span>' + esc(p.familia || p.categoria) + '</span>' + icon('chevron-right', 'w-3 h-3') + '<span class="text-primary">' + esc(p.tipo_producto || p.subcategoria) + '</span></div>' +
        '<div class="flex items-center gap-2"><p class="text-[11px] font-black uppercase tracking-widest text-primary">' + esc(p.sku) + '</p>' +
        (so ? '<span class="text-[9px] font-black uppercase bg-orange-500 text-white px-1.5 py-0.5">' + esc(n.specialOrder) + '</span>' : '<span class="text-[9px] font-black uppercase bg-green-600 text-white px-1.5 py-0.5">' + esc(n.inStock) + '</span>') + '</div>' +
        '<h2 class="text-xl font-black text-white leading-tight">' + esc(p.nombre) + '</h2>' + badges(p) +
        '<p class="text-sm text-white/55 leading-relaxed">' + esc(p.descripcion) + '</p>' +
        (specs.length ? '<div><p class="text-[10px] font-black uppercase tracking-widest text-white/30 mb-2">' + esc(n.techSpecs) + '</p><ul class="space-y-1">' + specs.map(function (s) { return '<li class="flex items-start gap-2 text-xs text-white/60"><span class="w-1 h-1 rounded-full bg-primary mt-1.5 shrink-0"></span>' + esc(s) + '</li>'; }).join('') + '</ul></div>' : '') +
        (o.colors.length ? '<div><p class="text-[10px] font-black uppercase tracking-widest text-white/30 mb-2">' + esc(n.color) + ': <span class="text-white">' + esc(st.color && st.color.nombre) + '</span></p><div class="flex gap-2 flex-wrap">' +
          o.colors.map(function (c, k) { return '<button data-color="' + k + '" title="' + esc(c.nombre) + '" class="w-8 h-8 border-2 transition-all ' + (st.color && st.color.nombre === c.nombre ? 'border-primary scale-110' : 'border-white/20 hover:border-white/50') + '" style="background-color: ' + (COL[c.nombre] || '#888') + ';"></button>'; }).join('') + '</div></div>' : '') +
        (o.sizes.length ? '<div><p class="text-[10px] font-black uppercase tracking-widest text-white/30 mb-2">' + esc(n.size) + ': <span class="text-white">' + esc(st.size) + '</span></p><div class="flex gap-2 flex-wrap">' +
          o.sizes.map(function (s) { return '<button data-size="' + esc(s) + '" class="' + chip(st.size === s) + '">' + esc(s) + '</button>'; }).join('') + '</div></div>' : '') +
        (o.types.length ? '<div><p class="text-[10px] font-black uppercase tracking-widest text-white/30 mb-2">' + esc(n.type) + ': <span class="text-white">' + esc(st.type) + '</span></p><div class="flex gap-2 flex-wrap">' +
          o.types.map(function (s) { return '<button data-type="' + esc(s) + '" class="' + chip(st.type === s) + '">' + esc(s) + '</button>'; }).join('') + '</div></div>' : '') +
        '<div class="pt-3 border-t border-white/8">' + (so ? '<p class="text-base font-black text-orange-400 uppercase">' + esc(n.requestQuote) + '</p>' : quote ? '<p class="text-sm font-black text-primary uppercase">' + esc(n.quote) + '</p>' : '<p class="text-2xl font-black text-primary">' + price + '</p>') + '</div>' +
        '<div class="flex flex-col gap-2 mt-auto"><a href="' + waCotizar(p.nombre) + '" target="_blank" rel="noopener noreferrer" class="flex items-center justify-center gap-2 py-3 bg-green-600 hover:bg-green-500 text-white font-black uppercase text-sm tracking-widest transition-colors">' + icon('message-circle', 'w-4 h-4') + esc(so ? n.requestAvailability : n.quoteWhatsApp) + '</a>' +
        (p.ficha_tecnica_url ? '<a href="' + esc(p.ficha_tecnica_url) + '" target="_blank" rel="noopener noreferrer" class="flex items-center justify-center gap-2 py-2.5 border border-white/20 hover:border-primary text-white/60 hover:text-primary font-black uppercase text-xs tracking-widest transition-colors">' + icon('download', 'w-3.5 h-3.5') + esc(n.downloadSpec) + '</a>' : '') + '</div>' +
        ((st.color || st.size) ? '<p class="text-[9px] text-white/20 font-bold uppercase tracking-widest">SKU: ' + esc(p.sku) + (st.color ? '-' + st.color.nombre.toUpperCase().replace('/', '') : '') + (st.size ? '-' + esc(st.size) : '') + '</p>' : '') +
        '</div></div></div></div>';
    }
    // estructura: [0] hero · [1] familias · [2] búsqueda · [3] cuerpo (aside + main)
    var hero = root.children[0], famBox = root.children[1], searchBar = root.children[2], bodyBox = root.children[3];
    var input = searchBar.querySelector('input'), toggles = searchBar.querySelector('.ml-auto');
    input.value = '';
    input.addEventListener('input', function () { st.q = input.value; render(); });

    function render() {
      var n = NL[st.lang], L = list(), es = st.lang === 'es';
      var h = hero.querySelector('h1'), pc = hero.querySelector('p');
      h.innerHTML = (es ? 'Catálogo de' : 'Product') + ' <span class="text-primary">' + (es ? 'Productos' : 'Catalog') + '</span>';
      pc.textContent = PR.length + ' ' + (es ? 'productos organizados por familia. Haz clic en cualquier producto para ver detalles.' : 'products organized by family. Click any product to view details.');
      famBox.querySelector('.grid').innerHTML = LF.filter(function (f) { return f.key !== 'all'; }).map(function (f) {
        var on = st.fam === f.key;
        return '<button data-fam="' + esc(f.key) + '" class="flex flex-col items-center gap-2 p-3 border transition-all duration-200 group text-center ' + (on ? 'border-primary bg-primary/10' : 'border-white/8 bg-zinc-900 hover:border-primary/40 hover:bg-white/5') + '"><span class="text-2xl">' + f.icon + '</span><span class="text-[9px] font-black uppercase tracking-wide leading-tight ' + (on ? 'text-primary' : 'text-white/50 group-hover:text-white') + '">' + esc(f.label[st.lang]) + '</span></button>';
      }).join('');
      input.placeholder = n.searchPlaceholder;
      var clear = input.parentElement.querySelector('[data-q-clear]');
      if (st.q && !clear) input.insertAdjacentHTML('afterend', '<button data-q-clear="" class="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white">' + icon('x', 'w-4 h-4') + '</button>');
      if (!st.q && clear) clear.remove();
      var on = 'bg-primary text-primary-foreground', off = 'text-white/40 hover:text-white';
      toggles.innerHTML = '<div class="flex items-center gap-1 bg-zinc-800 border border-white/10 text-xs font-black overflow-hidden">' + icon('globe', 'w-3.5 h-3.5 text-white/40 ml-2') +
        '<button data-lang="es" class="px-2.5 py-2 transition-colors ' + (st.lang === 'es' ? on : off) + '">ES</button><button data-lang="en" class="px-2.5 py-2 transition-colors ' + (st.lang === 'en' ? on : off) + '">EN</button></div>' +
        '<div class="flex items-center gap-1 bg-zinc-800 border border-white/10 text-xs font-black overflow-hidden">' + icon('dollar-sign', 'w-3.5 h-3.5 text-white/40 ml-2') +
        '<button data-cur="MXN" class="px-2.5 py-2 transition-colors ' + (st.cur === 'MXN' ? on : off) + '">MXN</button><button data-cur="USD" class="px-2.5 py-2 transition-colors ' + (st.cur === 'USD' ? on : off) + '">USD</button></div>';
      // barra lateral
      var flags = [['inStock', n.inStock, '✅'], ['sobre_pedido', n.specialOrder, '📋'], ['nuevo', n.new, '✨'], ['destacado', n.featured, '⭐'], ['en_promocion', n.promotion, '🏷️'], ['mayoreo_disponible', n.wholesale, '📦']];
      var aside = '<aside class="lg:w-60 shrink-0"><p class="text-[10px] font-black uppercase tracking-widest text-white/25 mb-3">' + esc(n.categories) + '</p><nav class="space-y-0.5 mb-6">' +
        LF.map(function (f) {
          var act = st.fam === f.key;
          return '<div><button data-fam="' + esc(f.key) + '" class="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm font-bold transition-all text-left group ' + (act ? 'bg-primary text-primary-foreground' : 'text-white/55 hover:text-white hover:bg-white/5') + '"><span class="text-base">' + f.icon + '</span><span class="leading-tight flex-1">' + esc(f.label[st.lang]) + '</span></button>' +
            (act && f.subcategorias ? '<div class="overflow-hidden febra-fade-in"><button data-sub="all" class="w-full flex items-center gap-2 pl-8 pr-3 py-1.5 text-xs font-bold transition-colors ' + (st.sub === 'all' ? 'text-primary' : 'text-white/35 hover:text-white/60') + '">' + icon('chevron-right', 'w-3 h-3') + ' Todos</button>' +
              f.subcategorias.map(function (s) { return '<button data-sub="' + esc(s) + '" class="w-full flex items-center gap-2 pl-8 pr-3 py-1.5 text-xs font-bold transition-colors ' + (st.sub === s ? 'text-primary' : 'text-white/35 hover:text-white/60') + '">' + icon('chevron-right', 'w-3 h-3') + ' ' + esc(s) + '</button>'; }).join('') + '</div>' : '') + '</div>';
        }).join('') + '</nav><p class="text-[10px] font-black uppercase tracking-widest text-white/25 mb-3">' + esc(n.filters) + '</p><div class="space-y-1">' +
        flags.map(function (f) {
          var act = st.flags.indexOf(f[0]) >= 0;
          return '<button data-flag="' + f[0] + '" class="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold transition-all text-left rounded-sm ' + (act ? 'bg-primary/20 text-primary border border-primary/40' : 'text-white/40 hover:text-white hover:bg-white/5 border border-transparent') + '"><span>' + f[2] + '</span><span>' + esc(f[1]) + '</span>' + (act ? icon('x', 'w-3 h-3 ml-auto opacity-60') : '') + '</button>';
        }).join('') + '</div></aside>';
      var fam = LF.filter(function (f) { return f.key === st.fam; })[0];
      var dirty = st.fam !== 'all' || st.sub !== 'all' || st.flags.length || st.q;
      var main = '<main class="flex-1"><div class="flex items-center justify-between mb-5"><p class="text-xs text-white/30 font-bold uppercase tracking-widest">' + L.length + ' ' + (es ? 'producto' : 'product') + (L.length !== 1 ? 's' : '') +
        (st.fam !== 'all' ? '<span> · </span><span>' + esc(fam && fam.label[st.lang]) + '</span>' : '') + (st.sub !== 'all' ? '<span> / </span><span>' + esc(st.sub) + '</span>' : '') + '</p>' +
        (dirty ? '<button data-reset="" class="text-[10px] font-black uppercase tracking-widest text-primary hover:text-white transition-colors">' + (es ? 'Limpiar filtros' : 'Clear filters') + ' ×</button>' : '') + '</div>' +
        (L.length ? '<div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 xl:grid-cols-4 gap-3">' + L.map(card).join('') + '</div>'
          : '<div class="py-32 text-center"><p class="text-white/20 text-lg font-black uppercase tracking-widest">' + (es ? 'Sin resultados' : 'No results') + '</p><p class="text-white/15 text-sm mt-2">' + (es ? 'Prueba con otro término o categoría' : 'Try a different search term or category') + '</p></div>') + '</main>';
      bodyBox.innerHTML = aside + main;
      var old = root.querySelector('[data-ficha-modal]');
      if (old) old.remove();
      if (st.modal != null) root.insertAdjacentHTML('beforeend', modal(PR[st.modal]));
    }
    function openFicha(i) {
      var o = opts(PR[i]);
      st.modal = i; st.color = o.colors[0] || null; st.size = o.sizes[0] || null; st.type = o.types[0] || null;
      render();
      var m = root.querySelector('[data-ficha-box]'); if (m) m.classList.add('febra-modal-in');
    }
    root.addEventListener('click', function (e) {
      var t = e.target.closest('[data-fam],[data-sub],[data-flag],[data-lang],[data-cur],[data-reset],[data-open-ficha],[data-ficha-close],[data-color],[data-size],[data-type],[data-q-clear],[data-ficha-modal]');
      if (!t) return;
      if (t.hasAttribute('data-ficha-modal')) { if (!e.target.closest('[data-ficha-box]')) { st.modal = null; render(); } return; }
      if (t.hasAttribute('data-fam')) { st.fam = t.getAttribute('data-fam'); st.sub = 'all'; }
      else if (t.hasAttribute('data-sub')) st.sub = t.getAttribute('data-sub');
      else if (t.hasAttribute('data-flag')) { var k = t.getAttribute('data-flag'), ix = st.flags.indexOf(k); if (ix >= 0) st.flags.splice(ix, 1); else st.flags.push(k); }
      else if (t.hasAttribute('data-lang')) st.lang = t.getAttribute('data-lang');
      else if (t.hasAttribute('data-cur')) st.cur = t.getAttribute('data-cur');
      else if (t.hasAttribute('data-reset')) { st.fam = 'all'; st.sub = 'all'; st.flags = []; st.q = ''; input.value = ''; }
      else if (t.hasAttribute('data-q-clear')) { st.q = ''; input.value = ''; }
      else if (t.hasAttribute('data-open-ficha')) { openFicha(+t.getAttribute('data-open-ficha')); return; }
      else if (t.hasAttribute('data-ficha-close')) st.modal = null;
      else if (t.hasAttribute('data-color')) st.color = opts(PR[st.modal]).colors[+t.getAttribute('data-color')];
      else if (t.hasAttribute('data-size')) st.size = t.getAttribute('data-size');
      else if (t.hasAttribute('data-type')) st.type = t.getAttribute('data-type');
      render();
    });
    render();
  }

  window.FEBRA_CATALOGO = function (root) {
    var kind = root.getAttribute('data-catalog');
    var src = kind === 'main' ? 'data/productos.js' : 'data/fichas.js';
    var ready = kind === 'main' ? window.FEBRA_DATOS : window.FEBRA_FICHAS;
    (ready ? Promise.resolve() : F.loadScript(ROOT + src)).then(function () {
      if (kind === 'main') catalogMain(root); else catalogFichas(root);
    });
  };
})();
