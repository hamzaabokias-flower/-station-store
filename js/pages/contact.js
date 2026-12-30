(function () {
  var BZ = window.BZ, esc = BZ.esc, I = BZ.icon, C = window.CFG || {}, v = BZ.view, wa = BZ.digits(C.whatsappNumber);
  function card(ic, title, val, href, ltr) {
    var tag = href ? 'a' : 'div';
    return val ? '<' + tag + (href ? ' href="' + esc(href) + '" target="_blank" rel="noopener"' : '') + ' class="info-card">' + I(ic, 'i-' + ic) + '<b>' + title + '</b><small' + (ltr ? ' dir="ltr"' : '') + '>' + esc(val) + '</small></' + tag + '>' : '';
  }
  var m = C.map || {}, ig = BZ.safeUrlFull(C.instagramUrl);
  var mapSrc = m.lat && m.lng ? 'https://maps.google.com/maps?q=' + encodeURIComponent(m.lat + ',' + m.lng) + '&z=13&output=embed' : '';
  v.innerHTML = BZ.head('تواصل معنا', 'نحن دائماً هنا لخدمتكم') +
    '<div class="info-cards">' +
      card('wa', 'واتساب', wa ? '+' + wa : '', wa ? 'https://wa.me/' + wa : '', true) +
      card('wa', 'هاتف', C.phone, C.phone ? 'tel:+' + BZ.digits(C.phone) : '', true) +
      card('ig', 'انستغرام', ig ? '@' + ig.replace(/\/+$/, '').split('/').pop() : '', ig, true) +
      card('pin', 'موقعنا', C.address, BZ.safeUrlFull(m.url)) +
      card('mail', 'البريد', C.email, C.email ? 'mailto:' + C.email : '', true) +
      card('clock', 'ساعات العمل', C.hours) +
    '</div><div class="contact">' +
    (mapSrc ? '<iframe class="map" loading="lazy" title="الخريطة" src="' + esc(mapSrc) + '"></iframe>' : '') +
    '<form class="box" id="cf"><h3>أرسل رسالة</h3><div class="form-grid"><div class="field"><label for="cn">الاسم</label><input id="cn" name="name" required maxlength="80"></div><div class="field"><label for="cmsg">رسالتك</label><textarea id="cmsg" name="message" required maxlength="2000"></textarea></div><button class="btn btn-primary" type="submit">' + I('wa') + 'إرسال عالواتساب</button><div id="cm"></div></div></form></div>';
  BZ.$('#cf').onsubmit = function (e) {
    e.preventDefault();
    var n = BZ.$('#cm'), name = BZ.$('#cn').value.trim(), msg = BZ.$('#cmsg').value.trim();
    if (!name || !msg) { n.className = 'notice err'; n.textContent = 'عبّي الاسم والرسالة'; }
    else if (wa) location.href = 'https://wa.me/' + wa + '?text=' + encodeURIComponent(name + '\n' + msg);
    else { n.className = 'notice err'; n.textContent = 'رقم الواتساب غير مضبوط'; }
  };
})();
