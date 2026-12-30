(async function () {
  var BZ = window.BZ, esc = BZ.esc, I = BZ.icon, C = window.CFG || {}, v = BZ.view;
  var D = C.delivery || {}, cities = D.cities || [], pays = C.payments || [];
  var rows = [];

  function has(n) { return n !== null && n !== undefined && n !== ''; }
  async function load() {
    var cart = BZ.cart.all(), prods = cart.length ? await BZ.products.list() : [], drop = [];
    rows = [];
    cart.forEach(function (i) {
      var p = prods.find(function (x) { return x.id === i.pid; });
      var vr = p && p.variants.find(function (x) { return x.id === i.vid; });
      if (!vr) { drop.push(i.key); return; }
      // المخزون مشترك بين كل الأسطر يلي من نفس الحجم
      var used = rows.reduce(function (a, r) { return a + (r.v.id === vr.id ? r.qty : 0); }, 0);
      var max = vr.stock == null ? 50 : Math.max(0, vr.stock - used);
      var known = (C.wraps || []).some(function (w) { return w.name === i.wrap; });
      var item = Object.assign({}, i, { wrap: known ? i.wrap : '', card: i.card && !!(C.card && C.card.enabled) });
      rows.push({ i: item, p: p, v: vr, qty: Math.min(i.qty, max), max: max, unit: Number(vr.price) > 0 ? Number(vr.price) + BZ.extras(item) : null });
    });
    drop.forEach(function (k) { BZ.cart.remove(k); });
  }
  function subtotal() { return rows.reduce(function (a, r) { return a + (r.unit || 0) * r.qty; }, 0); }
  function unpriced() { return rows.some(function (r) { return r.unit == null; }); }
  // null = الرسوم بتتحدد عالواتساب
  function feeFor(city, sub) {
    if (D.freeOver > 0 && sub >= D.freeOver) return 0;
    var c = cities.find(function (x) { return x.name === city; });
    if (c && has(c.fee)) return Number(c.fee);
    return has(D.defaultFee) ? Number(D.defaultFee) : null;
  }
  function opts(i) {
    return [i.wrap, i.card ? 'بطاقة' + (i.cardText ? ': ' + i.cardText : '') : '', i.note ? 'ملاحظة: ' + i.note : ''].filter(Boolean);
  }
  function lines() {
    return rows.map(function (r, n) {
      return '<div class="line"><a class="thumb" href="product.html?id=' + r.p.id + '">' + BZ.thumb(r.p) + '</a>' +
        '<div><a class="line__name" href="product.html?id=' + r.p.id + '">' + esc(r.p.name_ar) + '</a>' +
        '<div class="line__meta">' + (r.p.variants.length > 1 ? [r.v.label] : []).concat(opts(r.i)).map(esc).join(' · ') + '</div>' + (r.unit == null ? '<span class="price ask">' + BZ.ASK + '</span>' : BZ.usd(r.unit)) +
        (r.max <= 0 ? '<div class="notice err">نفدت الكمية</div>' : r.i.qty > r.max ? '<div class="notice info">الكمية المتاحة ' + r.max + ' فقط</div>' : '') + '</div>' +
        '<div class="line__end"><button class="icon-btn" data-rm="' + n + '" aria-label="حذف">' + I('trash') + '</button><div class="qty"><button data-q="' + n + '" data-d="-1" aria-label="إنقاص">−</button><span class="num">' + r.qty + '</span><button data-q="' + n + '" data-d="1" aria-label="زيادة">+</button></div></div></div>';
    }).join('');
  }
  function totals() {
    var sub = subtotal(), city = BZ.$('#city') ? BZ.$('#city').value : '', ship = city ? feeFor(city, sub) : null;
    if (unpriced()) { BZ.$('#sum').innerHTML = '<div class="notice info">السعر النهائي بيتأكد معك عالواتساب</div>'; return; }
    BZ.$('#sum').innerHTML = '<div class="sum__row"><span>المجموع</span>' + BZ.usd(sub) + '</div>' +
      '<div class="sum__row"><span>التوصيل</span><span>' + (!city && cities.length ? 'حسب المدينة' : ship == null ? 'يُحدَّد عالواتساب' : ship === 0 ? 'مجاني' : BZ.usd(ship)) + '</span></div>' +
      '<div class="sum__row total"><span>المجموع الكلي' + (ship == null ? ' <small>(بدون التوصيل)</small>' : '') + '</span>' + BZ.usd(sub + (ship || 0)) + '</div>';
  }
  function render() {
    if (!rows.length) { v.innerHTML = BZ.head('سلة التسوق') + BZ.empty('سلتك فاضية', 'تسوّق الآن', 'categories.html'); return; }
    v.innerHTML = BZ.head('سلة التسوق') + '<div class="cart"><div>' + lines() + '</div>' +
      '<form class="box sum" id="co" novalidate><h3>إتمام الطلب</h3><div class="form-grid">' +
      '<div class="field"><label for="name">الاسم الكامل</label><input id="name" maxlength="80" autocomplete="name"></div>' +
      '<div class="field"><label for="phone">رقم الهاتف / واتساب</label><input id="phone" type="tel" maxlength="25" autocomplete="tel" dir="ltr" placeholder="+963…"></div>' +
      (cities.length ? '<div class="field"><label for="city">المدينة</label><select id="city"><option value="">اختر المدينة</option>' + cities.map(function (c) { return '<option value="' + esc(c.name) + '">' + esc(c.name) + (has(c.fee) ? ' — $' + BZ.num(c.fee) : '') + '</option>'; }).join('') + '</select></div>' : '') +
      '<div class="field"><label for="addr">العنوان بالتفصيل</label><textarea id="addr" maxlength="300"></textarea></div>' +
      '<div class="field"><label for="notes">ملاحظات على الطلب (اختياري)</label><input id="notes" maxlength="500"></div></div>' +
      (pays.length ? '<h4>طريقة الدفع</h4>' + pays.map(function (m, i) { return '<label class="check"><input type="radio" name="pay" value="' + esc(m.label) + '"' + (i === 0 ? ' checked' : '') + '> ' + esc(m.label) + (m.note ? ' <small>' + esc(m.note) + '</small>' : '') + '</label>'; }).join('') : '') +
      '<div id="sum"></div><div id="co-m" role="alert"></div>' +
      '<button class="btn btn-primary btn-block" type="submit">إتمام الطلب</button></form></div>';
    wire(); totals();
  }
  function wire() {
    BZ.$$('[data-rm]').forEach(function (b) { b.onclick = function () { BZ.cart.remove(rows[+b.dataset.rm].i.key); refresh(); }; });
    BZ.$$('[data-q]').forEach(function (b) { b.onclick = function () {
      var r = rows[+b.dataset.q], n = r.qty + +b.dataset.d;
      if (n > r.max) { BZ.toast('الكمية المتاحة ' + r.max + ' فقط'); return; }
      if (n < 1) return;
      BZ.cart.setQty(r.i.key, n); refresh();
    }; });
    if (BZ.$('#city')) BZ.$('#city').onchange = totals;
    BZ.$('#co').onsubmit = submit;
  }
  async function refresh() {
    var fields = '#co input:not([type=radio]), #co textarea, #co select';
    var keep = {}, pay = (BZ.$('input[name=pay]:checked') || {}).value;
    BZ.$$(fields).forEach(function (e) { keep[e.id] = e.value; });
    await load(); render();
    BZ.$$(fields).forEach(function (e) { if (keep[e.id] != null) e.value = keep[e.id]; });
    BZ.$$('input[name=pay]').forEach(function (e) { if (e.value === pay) e.checked = true; });
    if (rows.length) totals();
  }
  function submit(e) {
    e.preventDefault();
    var m = BZ.$('#co-m'), val = function (id) { return BZ.$('#' + id) ? BZ.$('#' + id).value.trim() : ''; };
    function fail(t) { m.className = 'notice err'; m.textContent = t; }
    if (rows.some(function (r) { return r.qty < 1; })) return fail('احذف المنتجات غير المتوفرة أولاً');
    if (!val('name') || !val('phone') || !val('addr') || (cities.length && !val('city'))) return fail('عبّي الاسم والهاتف والمدينة والعنوان');
    if (BZ.digits(val('phone')).length < 7) return fail('رقم الهاتف غير صحيح');
    var wa = BZ.digits(C.whatsappNumber);
    if (!wa) return fail('رقم الواتساب غير مضبوط');
    var sub = subtotal(), ship = feeFor(val('city'), sub), pay = BZ.$('input[name=pay]:checked');
    var t = 'طلب جديد من ' + (C.brand || 'Flower Station') + '\n';
    rows.forEach(function (r) {
      t += '• ' + r.p.name_ar + (r.p.variants.length > 1 ? ' (' + r.v.label + ')' : '') + ' × ' + r.qty + (r.unit == null ? '' : ' = $' + BZ.num(r.unit * r.qty)) + '\n';
      opts(r.i).forEach(function (o) { t += '   - ' + o + '\n'; });
    });
    if (unpriced()) t += '\nالرجاء إرسال السعر الإجمالي';
    else {
      t += '\nالمجموع: $' + BZ.num(sub);
      t += '\nالتوصيل: ' + (ship == null ? 'يُحدَّد لاحقاً' : ship ? '$' + BZ.num(ship) : 'مجاني');
      t += '\nالإجمالي: $' + BZ.num(sub + (ship || 0)) + (ship == null ? ' (بدون التوصيل)' : '');
    }
    t += '\n\nالاسم: ' + val('name') + '\nالهاتف: ' + val('phone') + (val('city') ? '\nالمدينة: ' + val('city') : '') + '\nالعنوان: ' + val('addr');
    if (pay) t += '\nالدفع: ' + pay.value;
    if (val('notes')) t += '\nملاحظات: ' + val('notes');
    v.innerHTML = '<div class="success box"><h2>خطوة أخيرة</h2><p>اضغط الزر وأرسل الرسالة بالواتساب لتأكيد طلبك.</p><a class="btn btn-wa" id="send" target="_blank" rel="noopener" href="https://wa.me/' + wa + '?text=' + encodeURIComponent(t) + '">' + I('wa') + 'أرسل الطلب</a> <a class="btn btn-ghost" href="cart.html">رجوع للسلة</a></div>';
    BZ.$('#send').onclick = function () { BZ.cart.clear(); };
    window.scrollTo(0, 0);
  }
  v.innerHTML = BZ.skeletons(2);
  try { await load(); } catch (e) { v.innerHTML = BZ.empty('تعذّر تحميل السلة'); return; }
  render();
})();
