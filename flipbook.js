/* Folheador: transforma as imagens dentro de <div class="flipbook"> em um livreto.
   Para acrescentar uma página, basta acrescentar uma linha <img> no projects.html. */
document.querySelectorAll('.flipbook').forEach(function (box) {
  var imgs = Array.prototype.slice.call(box.querySelectorAll('img'));
  var total = imgs.length;
  if (total < 2) return;
  var ratio = imgs[0].getAttribute('width') / imgs[0].getAttribute('height') || 0.707;
  var page = 1;            // página que está sendo vista (na dupla, a da esquerda ou a capa)
  var single = null;       // true no celular: uma página por vez
  var stage = el('div', 'fb-stage'), book = el('div', 'fb-book'), bar = el('div', 'fb-bar');
  var prev = button('← Previous'), next = button('Next →'), label = el('span', ''), full = button('Full screen');
  label.setAttribute('aria-live', 'polite');
  imgs.forEach(function (i) { i.draggable = false; });
  box.textContent = '';
  stage.append(book);
  bar.append(prev, label, next);
  if (box.requestFullscreen) bar.append(full);
  box.append(stage, bar);

  function el(tag, cls) { var e = document.createElement(tag); e.className = cls; return e; }
  function button(text) { var b = el('button', ''); b.type = 'button'; b.textContent = text; return b; }
  function face(img, cls) { var f = el('div', 'fb-face ' + cls); if (img) f.append(img); return f; }

  function build() {
    book.textContent = '';
    book.classList.toggle('fb-one', single);
    for (var i = 0; i < total; i += single ? 1 : 2) {
      var leaf = el('div', 'fb-leaf');
      leaf.append(face(imgs[i], 'front'));
      if (!single) leaf.append(face(imgs[i + 1], 'back'));
      book.append(leaf);
    }
  }
  function layout() {
    var isFull = document.fullscreenElement === box;
    var width = isFull ? innerWidth - 24 : box.clientWidth;
    var one = width < 640;
    if (one !== single) { single = one; if (!one && page > 1 && page % 2) page--; build(); }
    var cols = single ? 1 : 2;
    var w = Math.min(width - 8, (isFull ? innerHeight - 100 : 720) * ratio * cols);
    book.style.width = w + 'px';
    book.style.height = w / cols / ratio + 'px';
    show();
  }
  function show() {
    var turned = single ? page - 1 : Math.floor(page / 2);
    var leaves = book.children, n = leaves.length;
    for (var i = 0; i < n; i++) {
      leaves[i].classList.toggle('turned', i < turned);
      leaves[i].style.zIndex = i < turned ? i + 1 : n - i + n;
    }
    var spread = !single && page > 1 && page < total;
    // Capa e contracapa ficam centralizadas
    book.style.transform = single || spread ? '' : 'translateX(' + (page === 1 ? -25 : 25) + '%)';
    label.textContent = (spread ? 'Pages ' + page + ' and ' + (page + 1) : 'Page ' + page) + ' of ' + total;
    prev.disabled = page === 1;
    next.disabled = page === total || (spread && page + 1 === total);
  }
  function go(dir) {
    if (dir > 0 ? next.disabled : prev.disabled) return;
    if (single) page += dir;
    else if (dir > 0) page = page === 1 ? 2 : page + 2;
    else page = page === 2 ? 1 : page - 2;
    show();
  }
  prev.addEventListener('click', function () { go(-1); });
  next.addEventListener('click', function () { go(1); });
  full.addEventListener('click', function () {
    if (document.fullscreenElement) document.exitFullscreen(); else box.requestFullscreen();
  });
  document.addEventListener('fullscreenchange', function () {
    full.textContent = document.fullscreenElement === box ? 'Exit full screen' : 'Full screen';
    layout();
  });
  box.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') go(1);
    if (e.key === 'ArrowLeft') go(-1);
  });
  // Clique na metade direita avança, na esquerda volta; no celular, arraste o dedo
  var startX = 0, startY = 0;
  stage.addEventListener('pointerdown', function (e) { startX = e.clientX; startY = e.clientY; });
  stage.addEventListener('pointerup', function (e) {
    var dx = e.clientX - startX, dy = e.clientY - startY;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) return go(dx < 0 ? 1 : -1);
    if (Math.abs(dx) + Math.abs(dy) > 10) return;
    var r = stage.getBoundingClientRect();
    go(e.clientX > r.left + r.width / 2 ? 1 : -1);
  });
  addEventListener('resize', layout);
  layout();
});
