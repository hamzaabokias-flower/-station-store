(async function () {
  var BZ = window.BZ, esc = BZ.esc, v = BZ.view, slug = (BZ.qs('slug') || 'about').replace(/[^a-z0-9_-]/gi, '');
  v.innerHTML = '<div class="skeleton" style="margin-top:24px"></div>';
  try {
    var r = await BZ.get('pages?select=*&slug=eq.' + encodeURIComponent(slug) + '&limit=1');
    if (!r[0]) throw 0;
    document.title = r[0].title + ' — ' + ((window.CFG || {}).brand || 'Flower Station');
    v.innerHTML = '<div class="page-head"><h1>' + esc(r[0].title) + '</h1></div><div class="box"><div class="prose">' + esc(r[0].body) + '</div></div>';
  } catch (e) { v.innerHTML = '<div class="empty"><h3>الصفحة غير موجودة</h3><a class="btn btn-primary" href="index.html">الرئيسية</a></div>'; }
})();
