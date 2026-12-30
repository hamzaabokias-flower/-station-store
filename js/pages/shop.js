(async function () {
  var BZ = window.BZ, esc = BZ.esc, v = BZ.view;
  v.innerHTML = BZ.skeletons(8);
  var prods, cats;
  try {
    var r = await Promise.all([BZ.products.list(), BZ.get('categories')]);
    prods = r[0]; cats = r[1];
  } catch (e) { v.innerHTML = BZ.empty('تعذّر تحميل المنتجات'); return; }
  var S = { q: BZ.qs('q') || '', cat: BZ.qs('cat') || '', sort: 'default' };

  v.innerHTML = '<div class="page-head"><h1 id="ttl"></h1></div>' +
    '<div class="chips">' + [{ id: '', name_ar: 'الكل' }].concat(cats).map(function (c) { return '<button class="chip" data-v="' + esc(c.id) + '">' + esc(c.name_ar) + '</button>'; }).join('') + '</div>' +
    '<div class="toolbar"><div class="field"><input id="fq" type="search" placeholder="ابحث بالاسم…"></div>' +
    '<div class="field field--sort"><select id="fsort" aria-label="الترتيب"><option value="default">الترتيب الافتراضي</option><option value="asc">السعر: الأقل أولاً</option><option value="desc">السعر: الأعلى أولاً</option><option value="new">الأحدث</option></select></div></div><div id="list"></div>';

  function render() {
    var q = S.q.trim().toLowerCase();
    var r = prods.filter(function (p) { return (!S.cat || p.category_id === S.cat) && (!q || p.name_ar.toLowerCase().indexOf(q) > -1); });
    if (S.sort === 'asc') r.sort(function (a, b) { return (a.minPrice == null ? 1e12 : a.minPrice) - (b.minPrice == null ? 1e12 : b.minPrice); });
    else if (S.sort === 'desc') r.sort(function (a, b) { return (b.minPrice || 0) - (a.minPrice || 0); });
    else if (S.sort === 'new') r.sort(function (a, b) { return b.id - a.id; });
    BZ.$('#list').innerHTML = r.length ? '<div class="grid">' + r.map(BZ.card).join('') + '</div>' : BZ.empty('ما في نتائج مطابقة');
    BZ.bindCards(BZ.$('#list'));
    BZ.$$('.chip').forEach(function (c) { c.classList.toggle('on', S.cat === c.dataset.v); });
    var cat = cats.find(function (c) { return c.id === S.cat; });
    BZ.$('#ttl').textContent = cat ? cat.name_ar : 'كل المنتجات';
  }
  BZ.$('#fq').value = S.q;
  BZ.$$('.chip').forEach(function (c) { c.onclick = function () { S.cat = c.dataset.v; render(); }; });
  BZ.$('#fq').oninput = BZ.debounce(function () { S.q = this.value; render(); }, 200);
  BZ.$('#fsort').onchange = function () { S.sort = this.value; render(); };
  render();
})();
