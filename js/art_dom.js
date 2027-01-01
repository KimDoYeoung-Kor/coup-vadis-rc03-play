/* 아트패스 2(S01-ARTPASS-01): 아트 층(art/art.css)이 쓰는 F1 시안의 틀(책상·탭·서류철 덮개·수첩 표지 이름표)에 필요한 감싸기만 더한다.
   ID·이벤트·게임 상태는 건드리지 않는다(요소를 옮기거나 감쌀 뿐). */
(function () {
  function $(id) { return document.getElementById(id); }
  var tb = $('topbar'), main = document.querySelector('main');
  if (!tb || !main) return;
  var desk = document.createElement('div'); desk.className = 'desk';
  tb.parentNode.insertBefore(desk, tb);
  [tb, $('proto-banner'), $('save-banner'), main].forEach(function (n) { if (n) desk.appendChild(n); });
  main.classList.add('folder');

  var brand = tb.querySelector('.brand');
  if (brand) { var s = document.createElement('span'); while (brand.firstChild) s.appendChild(brand.firstChild); brand.appendChild(s); brand.classList.add('tab'); }
  var inf = $('top-influence');
  if (inf) {
    inf.classList.add('tab');
    Array.prototype.slice.call(inf.childNodes).forEach(function (n) {
      if (n.nodeType === 3 && n.textContent.trim()) { var l = document.createElement('span'); l.textContent = n.textContent.trim(); inf.replaceChild(l, n); }
    });
  }
  var row2 = tb.querySelector('.row2'), row3 = $('exec-row');
  if (row2) { var cover = document.createElement('div'); cover.className = 'cover'; tb.insertBefore(cover, row2); cover.appendChild(row2); if (row3) cover.appendChild(row3); }

  var sum = $('nb-main-title');
  if (sum && !sum.querySelector('.nb-label')) {
    var lab = document.createElement('span'); lab.className = 'nb-label';
    while (sum.firstChild) lab.appendChild(sum.firstChild);
    var car = document.createElement('span'); car.className = 'caret'; car.setAttribute('aria-hidden', 'true');
    sum.appendChild(car); sum.appendChild(lab);
  }
})();
