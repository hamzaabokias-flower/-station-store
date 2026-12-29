(async function () {
  var BZ = window.BZ, esc = BZ.esc, v = BZ.view;
  v.innerHTML = BZ.head('الأصناف المميزة') + BZ.skeletons(4);
  try {
    var r = await Promise.all([BZ.get('categories'), BZ.products.list()]);
    var cats = r[0].filter(function (c) { return c.featured; }), prods = r[1];
    v.innerHTML = BZ.head('الأصناف المميزة') + (cats.length ? '<div class="cats">' + cats.map(BZ.catCard).join('') + '</div>' + cats.map(function (c) {
      var list = prods.filter(function (p) { return p.category_id === c.id; }).slice(0, 4);
      return list.length ? '<section class="section"><h2 class="section__title">' + esc(c.name_ar) + '</h2><div class="grid">' + list.map(BZ.card).join('') + '</div></section>' : '';
    }).join('') : BZ.empty('ما في أصناف مميزة بعد', 'كل الأصناف', 'categories.html'));
    BZ.bindCards(v);
  } catch (e) { v.innerHTML = BZ.empty('تعذّر تحميل البيانات'); }
})();
