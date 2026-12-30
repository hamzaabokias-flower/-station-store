(async function () {
  var BZ = window.BZ, esc = BZ.esc, I = BZ.icon, C = window.CFG || {}, v = BZ.view;
  var id = parseInt(BZ.qs('id'), 10), p, all = [];
  v.innerHTML = '<div class="pdp"><div class="skeleton" style="aspect-ratio:1"></div><div class="skeleton"></div></div>';
  try {
    all = await BZ.products.list();
    p = all.find(function (x) { return x.id === id; });
  } catch (e) {}
  if (!p || !p.variants.length) { v.innerHTML = BZ.empty('المنتج غير موجود أو غير متاح', 'تصفّح الأصناف', 'categories.html'); return; }
  document.title = p.name_ar + ' — ' + (C.brand || 'Flower Station');

  function avail(x) { return x.stock == null || x.stock > 0; }
  var sel = p.variants.find(avail) || p.variants[0];
  var qty = 1, imgIdx = 0, imgs = (p.images || []).map(BZ.safeUrl).filter(Boolean);
  var low = Number(C.lowStock) || 3;
  var wraps = p.wrap === false ? [] : (C.wraps || []);
  var card = C.card || {}, wa = BZ.digits(C.whatsappNumber);
  function plus(n) { return Number(n) > 0 ? '<small class="num">+$' + BZ.num(n) + '</small>' : ''; }

  v.innerHTML = '<div class="crumbs"><a href="index.html">الرئيسية</a>' + (p.category ? ' / <a href="shop.html?cat=' + encodeURIComponent(p.category.id) + '">' + esc(p.category.name_ar) + '</a>' : '') + '</div>' +
    '<div class="pdp"><div><div class="gallery__main" id="gmain"></div><div class="gallery__thumbs" id="gthumbs"></div></div>' +
    '<div class="pinfo"><h1>' + esc(p.name_ar) + '</h1><div id="pp"></div>' +
      (p.description ? '<p class="desc">' + esc(p.description) + '</p>' : '') +
      (p.variants.length > 1 ? '<h4>الحجم</h4><div class="opts" id="sizes"></div>' : '') +
      '<div class="stock-line" id="stk"></div>' +
      (wraps.length ? '<h4>التغليف</h4><div class="opts">' + wraps.map(function (w, i) {
        return '<label class="opt"><input type="radio" name="wrap" value="' + esc(w.name) + '"' + (i === 0 ? ' checked' : '') + '><span>' + esc(w.name) + plus(w.price) + '</span></label>';
      }).join('') + '</div>' : '') +
      (card.enabled ? '<label class="check"><input type="checkbox" id="card"> ' + I('mail') + ' إضافة بطاقة ' + plus(card.fee) + '</label><div class="field" id="cardw" hidden><textarea id="ctext" maxlength="300" placeholder="اكتب العبارة يلي بدك ياها على البطاقة…"></textarea></div>' : '') +
      '<h4>ملاحظات</h4><div class="field"><textarea id="note" maxlength="300" placeholder="لون معيّن، موعد التسليم…"></textarea></div>' +
      '<div class="buy"><div class="qty"><button id="qm" aria-label="إنقاص">−</button><span class="num" id="qv">1</span><button id="qp" aria-label="زيادة">+</button></div>' +
        '<button class="btn btn-primary grow" id="add">' + I('cart') + 'أضف للسلة</button>' +
        '<button class="icon-btn bordered" id="pfav" aria-label="المفضلة">' + I('heart') + '</button></div>' +
      '<div class="buy"><button class="btn btn-ghost grow" id="buynow">اطلب الآن</button>' +
        (wa ? '<a class="btn btn-wa grow" id="wabtn" target="_blank" rel="noopener">' + I('wa') + 'اطلب عالواتساب</a>' : '') + '</div>' +
    '</div></div><div id="related"></div>';

  var $ = BZ.$;
  function options() {
    var w = $('input[name=wrap]:checked'), c = !!($('#card') && $('#card').checked);
    return { pid: p.id, vid: sel.id, qty: qty, wrap: w ? w.value : '', card: c, cardText: c ? $('#ctext').value.trim() : '', note: $('#note').value.trim() };
  }
  function waText() {
    var o = options(), unit = Number(sel.price) > 0 ? Number(sel.price) + BZ.extras(o) : null;
    var t = 'طلب جديد من ' + (C.brand || 'Flower Station') + '\n• ' + p.name_ar + (p.variants.length > 1 ? ' (' + sel.label + ')' : '') + ' × ' + qty + (unit == null ? '' : ' = $' + BZ.num(unit * qty));
    if (o.wrap) t += '\nالتغليف: ' + o.wrap;
    if (o.card) t += '\nبطاقة: ' + (o.cardText || 'نعم');
    if (o.note) t += '\nملاحظات: ' + o.note;
    if (unit == null) t += '\nالرجاء إرسال السعر';
    return t + '\n\n' + location.href;
  }
  function gallery() {
    $('#gmain').innerHTML = imgs.length ? '<img src="' + esc(imgs[imgIdx]) + '" alt="' + esc(p.name_ar) + '">' : BZ.thumb(p);
    $('#gthumbs').innerHTML = imgs.length > 1 ? imgs.map(function (u, i) { return '<button class="' + (i === imgIdx ? 'on' : '') + '" data-i="' + i + '" aria-label="صورة ' + (i + 1) + '"><img src="' + esc(u) + '" alt=""></button>'; }).join('') : '';
    BZ.$$('#gthumbs button').forEach(function (b) { b.onclick = function () { imgIdx = +b.dataset.i; gallery(); }; });
  }
  function paint() {
    var s = sel.stock, max = s == null ? 50 : Math.max(1, s);
    if (qty > max) qty = max;
    var unit = Number(sel.price) + BZ.extras(options()), old = Number(sel.old_price) > Number(sel.price) ? Number(sel.old_price) : null;
    $('#pp').innerHTML = !(Number(sel.price) > 0) ? '<div class="pprice ask">' + BZ.ASK + '</div>' : '<div class="pprice">' + BZ.usd(unit) + (old ? '<span class="price old num">$' + BZ.num(old + unit - sel.price) + '</span>' : '') + '</div>';
    if ($('#sizes')) {
      $('#sizes').innerHTML = p.variants.map(function (y) {
        return '<button class="opt-btn' + (y.id === sel.id ? ' on' : '') + '" data-v="' + y.id + '"' + (avail(y) ? '' : ' disabled') + '>' + esc(y.label) + (Number(y.price) > 0 ? ' <small class="num">$' + BZ.num(y.price) + '</small>' : '') + '</button>';
      }).join('');
      BZ.$$('[data-v]', $('#sizes')).forEach(function (b) { b.onclick = function () { sel = p.variants.find(function (y) { return y.id === +b.dataset.v; }); qty = 1; paint(); }; });
    }
    var st = $('#stk');
    st.className = 'stock-line ' + (!avail(sel) ? 'no' : s != null && s <= low ? 'low' : '');
    st.textContent = !avail(sel) ? 'نفدت الكمية' : s != null && s <= low ? 'بقي ' + s + ' فقط!' : '';
    $('#qv').textContent = qty;
    $('#add').disabled = $('#buynow').disabled = !avail(sel);
    if ($('#wabtn')) $('#wabtn').hidden = !avail(sel);
    $('#pfav').classList.toggle('on', BZ.favs.has(p.id));
  }
  $('#qm').onclick = function () { qty = Math.max(1, qty - 1); paint(); };
  $('#qp').onclick = function () { if (qty < (sel.stock == null ? 50 : sel.stock)) qty++; else BZ.toast('وصلت للكمية المتاحة'); paint(); };
  function add() { BZ.cart.add(options()); BZ.toast('أُضيف للسلة ✓'); }
  $('#add').onclick = add;
  $('#buynow').onclick = function () { add(); location.href = 'cart.html'; };
  BZ.$$('input[name=wrap]').forEach(function (r) { r.onchange = paint; });
  if ($('#card')) $('#card').onchange = function () { $('#cardw').hidden = !this.checked; paint(); };
  // الرابط بينبني لحظة الضغط حتى ياخد آخر خيارات
  if ($('#wabtn')) $('#wabtn').onclick = function () { this.href = 'https://wa.me/' + wa + '?text=' + encodeURIComponent(waText()); };
  $('#pfav').onclick = function () { var on = BZ.favs.toggle(p.id); this.classList.toggle('on', on); BZ.toast(on ? 'أُضيف للمفضلة' : 'أُزيل من المفضلة'); };

  var rel = all.filter(function (x) { return x.id !== p.id && x.category_id === p.category_id; }).slice(0, 4);
  if (rel.length) { $('#related').innerHTML = '<section class="section"><h2 class="section__title">ممكن يعجبك</h2><div class="grid">' + rel.map(BZ.card).join('') + '</div></section>'; BZ.bindCards($('#related')); }
  gallery(); paint();
})();
