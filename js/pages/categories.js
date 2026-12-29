(async function () {
  var BZ = window.BZ, v = BZ.view;
  v.innerHTML = BZ.head('الأصناف') + BZ.skeletons(4);
  try {
    var cats = await BZ.get('categories');
    v.innerHTML = BZ.head('الأصناف', 'اختار الصنف يلي بيناسب مناسبتك') +
      (cats.length ? '<div class="cats">' + cats.map(BZ.catCard).join('') + '</div>' : BZ.empty('ما في أصناف بعد')) +
      '<p class="section__more"><a class="btn btn-ghost" href="shop.html">كل المنتجات</a></p>';
  } catch (e) { v.innerHTML = BZ.empty('تعذّر تحميل الأصناف'); }
})();
