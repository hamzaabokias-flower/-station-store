(async function () {
  var BZ = window.BZ, esc = BZ.esc, I = BZ.icon, C = window.CFG || {}, v = BZ.view;
  v.innerHTML = '<div class="hero skeleton"></div>';
  var banners = [], cats = [], prods = [];
  try {
    var r = await Promise.all([BZ.get('banners'), BZ.get('categories'), BZ.products.list()]);
    banners = r[0]; cats = r[1]; prods = r[2];
  } catch (e) { v.innerHTML = BZ.empty('تعذّر تحميل البيانات'); return; }
  if (!banners.length) banners = [{ title: C.brand || 'Flower Station', subtitle: C.tagline, button_text: 'تسوّق الآن', link: 'categories.html' }];

  var top = BZ.safeUrl(C.decorTop), side = BZ.safeUrl(C.decorSide);
  var hero = '<section class="hero">' +
    (top ? '<img class="hero__top" src="' + esc(top) + '" alt="">' : '') +
    (side ? '<img class="hero__side hero__side--a" src="' + esc(side) + '" alt=""><img class="hero__side hero__side--b" src="' + esc(side) + '" alt="">' : '') +
    banners.map(function (b, i) {
      var img = BZ.safeUrl(b.image);
      return '<div class="slide' + (i === 0 ? ' is-on' : '') + '">' + (img ? '<img class="slide__bg" src="' + esc(img) + '" alt="">' : '') +
        '<div class="slide__text"><h1 dir="auto">' + esc(b.title) + '</h1><p>' + esc(b.subtitle || '') + '</p>' +
        '<a class="btn btn-primary btn-lg" href="' + esc(BZ.safeUrl(b.link) || 'categories.html') + '">' + esc(b.button_text || 'تسوّق الآن') + I('arrow') + '</a></div></div>';
    }).join('') +
    '<a class="hero__down" href="#offers" aria-label="انزل للعروض">' + I('arrow') + '</a></section>';

  function sec(id, title, body, link, show) {
    if (!show) return '';
    return '<section class="section container" id="' + id + '"><h2 class="section__title">' + title + '</h2>' + body + '<p class="section__more"><a class="btn btn-ghost" href="' + link + '">عرض الكل</a></p></section>';
  }
  function grid(list) { return '<div class="grid">' + list.slice(0, 8).map(BZ.card).join('') + '</div>'; }
  var sale = prods.filter(function (p) { return p.onSale; });
  var fcats = cats.filter(function (c) { return c.featured; });
  var hot = prods.filter(function (p) { return p.featured; });

  v.innerHTML = hero +
    sec('offers', 'العروض', grid(sale), 'offers.html', sale.length) +
    sec('cats', 'أصنافنا المميزة', '<div class="cats">' + fcats.map(BZ.catCard).join('') + '</div>', 'featured.html', fcats.length) +
    sec('popular', 'الأكثر رواجاً', grid(hot), 'shop.html', hot.length);
  BZ.bindCards(v);

  var slides = BZ.$$('.slide', v), cur = 0;
  if (slides.length > 1) setInterval(function () {
    slides[cur].classList.remove('is-on'); cur = (cur + 1) % slides.length; slides[cur].classList.add('is-on');
  }, 6000);
})();
