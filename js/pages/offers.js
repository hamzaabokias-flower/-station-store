(async function () {
  var BZ = window.BZ, v = BZ.view;
  v.innerHTML = BZ.head('العروض') + BZ.skeletons(4);
  try {
    var list = (await BZ.products.list()).filter(function (p) { return p.onSale; });
    list.sort(function (a, b) { return b.salePct - a.salePct; });
    v.innerHTML = BZ.head('العروض', 'خصومات على ورد مختار') + (list.length ? '<div class="grid">' + list.map(BZ.card).join('') + '</div>' : BZ.empty('ما في عروض حالياً', 'تصفّح الأصناف', 'categories.html'));
    BZ.bindCards(v);
  } catch (e) { v.innerHTML = BZ.empty('تعذّر تحميل العروض'); }
})();
