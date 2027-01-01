/* 쿠를 하자! S03 화면 장식(표시 전용). 게임 상태·저장·판정을 읽거나 바꾸지 않는다. 덧붙인 요소는 모두 aria-hidden */
(function(){
 'use strict';
 var $=function(i){return document.getElementById(i)},NS='http://www.w3.org/2000/svg';
 function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
 function deco(t,c,x){var e=el(t,c,x);e.setAttribute('aria-hidden','true');return e}
 /* 선으로만 그린 자체 아이콘(20×20, 굵기 1.5) */
 var I={note:'M5 3h9a1.5 1.5 0 0 1 1.5 1.5v11A1.5 1.5 0 0 1 14 17H5zM5 3v14M8 7h4.5M8 10h4.5M3.3 6H5M3.3 10H5M3.3 14H5',gov:'M3 8h14L10 3.5zM5 8v6.5M8.4 8v6.5M11.6 8v6.5M15 8v6.5M3 17h14M3.8 14.5h12.4',mil:'M10 2.8l6 2.2v4.6c0 3.7-2.5 6.3-6 7.6-3.5-1.3-6-3.9-6-7.6V5zM7.4 9.8l1.9 1.9 3.4-3.6',pol:'M3 16.5V12M7 16.5V8M11 16.5v-6M15 16.5V5M2.5 7.5L7 4l4 2.8L16.5 2.5',
  feed:'M3 4.5h11v11.2a1.3 1.3 0 0 0 1.3 1.3H4.5A1.5 1.5 0 0 1 3 15.5zM14 8h3v7.7a1.3 1.3 0 0 1-2.7 0M5.6 7.5h5.8M5.6 10.5h5.8M5.6 13.5h3.4',inf:'M10 3.2a6.8 6.8 0 1 0 0 13.6 6.8 6.8 0 0 0 0-13.6zM10 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',msg:'M4.5 4h11A1.5 1.5 0 0 1 17 5.5v6.5a1.5 1.5 0 0 1-1.5 1.5H9l-3.7 3v-3h-.8A1.5 1.5 0 0 1 3 12V5.5A1.5 1.5 0 0 1 4.5 4z',
  doc:'M5 2.8h6.5L15 6.3v10.9H5zM11.3 3v3.5H15M7.5 9.8h5M7.5 12.8h5',live:'M10 8.6a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8zM6.8 6.8a4.5 4.5 0 0 0 0 6.4M13.2 6.8a4.5 4.5 0 0 1 0 6.4M4.3 4.3a8 8 0 0 0 0 11.4M15.7 4.3a8 8 0 0 1 0 11.4',pick:'M4 5.5l1.3 1.3L7.6 4.3M4 13.5l1.3 1.3 2.3-2.5M10.5 6H16.5M10.5 14H16.5',
  sign:'M3 16.5c2-.2 2.6-2.3 4-2.3s1 1.8 2.5 1.8H17M7.5 11.5l7-7.8 2 1.9-7.1 7.7-2.5.7z',clock:'M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM10 6v4.2l2.8 1.7',user:'M10 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM4 16.5c.6-2.8 2.9-4.3 6-4.3s5.4 1.5 6 4.3'};
 function icon(n){var s=document.createElementNS(NS,'svg'),p=document.createElementNS(NS,'path');s.setAttribute('viewBox','0 0 20 20');s.setAttribute('class','s3-ico');s.setAttribute('aria-hidden','true');p.setAttribute('d',I[n]||I.doc);s.appendChild(p);return s}
 function lights(){var t=deco('span','s3-tl');for(var i=0;i<3;i++)t.appendChild(el('i'));return t}
 function bar(n,t){var b=deco('div','s3-bar');b.appendChild(lights());var h=el('span','s3-bt');if(n)h.appendChild(icon(n));h.appendChild(el('b',null,t));b.appendChild(h);return b}
 function pre(p,e){p.insertBefore(e,p.firstChild);return e}

 /* 시작 화면 아래의 서체 고지 */
 function foot(){var p=el('p','s3-foot'),b=el('button','s3-link',COUP_S03_CREDITS.fonts.title);b.type='button';b.addEventListener('click',credits);p.appendChild(b);return p}
 function credits(){var F=COUP_S03_CREDITS.fonts,d=el('dialog','s3-credits'),x=el('button','primary','닫기'),h=el('h2',null,F.title);h.id='s3-credits-title';d.setAttribute('aria-labelledby',h.id);
  d.appendChild(bar('doc','안내'));d.appendChild(h);F.lines.forEach(function(t){d.appendChild(el('p',null,t))});x.type='button';x.addEventListener('click',function(){d.close()});d.appendChild(x);
  d.addEventListener('close',function(){d.remove()});document.body.appendChild(d);d.showModal();x.focus()}

 /* 창 뒤로 솟은 밤 도시와 창 제목줄 */
 var desk=document.querySelector('.desk')||document.body;desk.parentNode.insertBefore(deco('div','s3-roof'),desk);
 pre(document.querySelector('#topbar .row1'),lights());
 $('topbar').querySelector('.row1').insertBefore(deco('span','s3-wt','여섯 시간의 서명'),$('top-influence'));

 /* 시각 숫자: #clock 글을 그대로 받아 숫자만 크게 보인다(원래 글은 보조기기용으로 남는다) */
 var clock=$('clock'),count=deco('span','s3-count'),shown;clock.parentNode.insertBefore(count,clock);
 function drawClock(){var part=document.querySelector('#stage .chip'),t=clock.textContent.trim(),h=part&&/^\d\d:\d\d$/.exec(part.textContent.trim());
  var s=h?h[0]:t;if(s===shown)return;shown=s;count.textContent='';count.classList.toggle('is-hour',!!h);
  s.split(/(\d\d:\d\d|\d+)/).forEach(function(x){if(x.trim())count.appendChild(el(/\d/.test(x)?'b':'span',null,x.trim()))})}
 new MutationObserver(drawClock).observe(clock,{childList:true,characterData:true,subtree:true});

 var stage=$('stage');
 function drawStage(){
  drawClock();
  var sheet=stage.querySelector('.news-sheet');if(sheet&&!sheet.querySelector('.s3-bar')){var b=bar('live','속보');b.className+=' s3-live';pre(sheet,b)}
  var L=stage.querySelector('.letter');if(L&&!L.querySelector('.s3-msg')){var m=deco('div','s3-msg'),w=el('span','s3-who');m.appendChild(el('span','s3-av','루'));w.appendChild(el('b',null,'루카시'));w.appendChild(el('small',null,'문자 메시지'));m.appendChild(w);pre(L,m)}
  var c=stage.querySelector('.card');if(!c||c.querySelector('.s3-bar'))return;
  var chip=stage.querySelector('.card>.chip'),k=c.querySelector('#btn-start,.link-boundary')?'start':chip?(/chip-(\w+)/.exec(chip.className)||[])[1]:c.classList.contains('idle')?'idle':'end';
  if(k!=='start'&&c.querySelector('.afterword,.go-text,.sign-coda,#save-panel'))k='end';
  if(chip&&/^\d\d:\d\d$/.test(chip.textContent.trim()))k='night';
  if(c.querySelector('.memo.order'))k='order';if(k==='scene'&&c.querySelector('.choice,.prompt'))k='decide';
  c.setAttribute('data-s3',k);document.body.setAttribute('data-s3-scene',k);
  var t={start:['gov','시작'],idle:['clock','관저 집무실'],letter:['msg','메시지'],notebook:['note','수첩'],night:['live','상황 일지'],order:['sign','서명'],decide:['pick','결정'],boundary:['clock','한 주'],end:['doc','기록'],news:['live','속보'],tutorial:['doc','안내']}[k]||['doc','장면'];
  if(k==='idle')pre(c,deco('div','s3-view'));
  if(k==='start'&&window.COUP_S03_CREDITS&&COUP_S03_CREDITS.fonts)c.appendChild(foot());
  pre(c,bar(t[0],t[1]));
 }
 function heads(){[].forEach.call(document.querySelectorAll('.pn[data-panel] .pn-head'),function(b){if(!b.querySelector('.s3-ico'))pre(b,icon({office:'gov',military:'mil',politics:'pol'}[b.closest('.pn').getAttribute('data-panel')]))});
  }
 new MutationObserver(drawStage).observe(stage,{childList:true});
 new MutationObserver(heads).observe($('panels'),{childList:true});
 pre(document.querySelector('#nb-main-title .nb-label')||$('nb-main-title'),icon('note'));
 [].forEach.call(document.querySelectorAll('#side>.panel>h3'),function(h,i){pre(h,icon(i?'inf':'feed'))});
 [].forEach.call(document.querySelectorAll('.nb-sheet-bar'),function(b){pre(b,lights()).classList.add('is-live')});
 /* 뜨는 창(준비·인물·확인): 제목줄에 세 단추를 붙인다 */
 new MutationObserver(function(l){l.forEach(function(r){[].forEach.call(r.addedNodes,function(n){if(n.nodeType!==1)return;var c=n.matches('.ready-overlay,.char-overlay,.confirm-overlay')&&n.querySelector('.ready-card,.char-card,.confirm-card');
  if(c&&!c.querySelector('.s3-bar')){var b=pre(c,n.matches('.ready-overlay')?bar('pick','준비'):n.matches('.char-overlay')?bar('user','인물'):bar('doc','확인'));if(n.matches('.ready-overlay'))b.querySelector('.s3-tl').classList.add('is-live')}
  var f=n.matches('.news-overlay')&&n.querySelector('.feed-doc,.news-sheet');if(f&&!f.querySelector('.s3-bar'))pre(f,bar(f.matches('.news-sheet')?'live':'feed',f.matches('.news-sheet')?'속보':'소식'))})})}).observe(document.body,{childList:true});
 /* 화면 너비에 맞춰 도시 띠를 붙이려고 가운데 칸 너비를 알려 준다 */
 function width(){document.documentElement.style.setProperty('--stw',stage.clientWidth+'px')}
 if('ResizeObserver' in window)new ResizeObserver(width).observe(stage);else window.addEventListener('resize',width);
 width();
 /* 붉은 단추: 닫을 수 있는 창에서는 닫기 단추와 같은 일을 한다(같은 단추를 대신 누를 뿐이다) */
 document.addEventListener('click',function(e){var i=e.target;if(!i.matches||!i.matches('.s3-tl.is-live i:first-child'))return;
  var b=i.closest('.nb-sheet')?$('nb-main-close'):(i.closest('.ready-card')||document.createElement('i')).querySelector('.actions button');if(b)b.click()});
 heads();drawStage();drawClock();
})();
