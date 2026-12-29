(async function () {
  var BZ = window.BZ, v = BZ.view;
  var none = BZ.head('مفضلتي') + BZ.empty('ما أضفت شي للمفضلة بعد', 'تصفّح الأصناف', 'categories.html');
  async function render() {
    var ids = BZ.favs.all();
    if (!ids.length) { v.innerHTML = none; return; }
    try {
      var list = await BZ.products.list('id=in.(' + ids.join(',') + ')');
      list.sort(function (a, b) { return ids.indexOf(a.id) - ids.indexOf(b.id); });
      v.innerHTML = list.length ? BZ.head('مفضلتي') + '<div class="grid">' + list.map(BZ.card).join('') + '</div>' : none;
      BZ.bindCards(v);
    } catch (e) { v.innerHTML = BZ.empty('تعذّر تحميل المفضلة'); }
  }
  BZ.onChange(function () { if (BZ.favs.all().length !== BZ.$$('.pcard', v).length) render(); });
  render();
})();
