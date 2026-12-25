/* Shared motion helpers, used as LM.name(...). Pages must keep working if this file never loads: call it as window.LM&&LM.shake(el). */
(function(){
  var mq=matchMedia('(prefers-reduced-motion: reduce)'), LM=window.LM={};
  function still(){ return mq.matches; }
  function svg(d,c){ return '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"'+(c?' class="'+c+'"':'')+'>'+d+'</svg>'; }
  var CHECK='<path pathLength="1" d="M5 12.5l4.5 4.5L19 7"/>', COPY='<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M15 5H6a2 2 0 0 0-2 2v9"/>';
  LM.still=still;
  /* Pop-ups cover the page, so toasts and confetti go inside the one that is open */
  function host(){ var d=document.querySelectorAll('dialog[open]'); return d[d.length-1]||document.body; }

  LM.check=function(){ var s=document.createElement('span'); s.className='lm-check'; s.setAttribute('aria-hidden','true'); s.innerHTML=svg(CHECK); return s; };

  LM.shake=function(el){ if(el&&!still()) el.animate([0,-7,6,-4,3,0].map(function(x){ return {transform:'translateX('+x+'px)'}; }),{duration:380,easing:'ease-out'}); };

  /* Each character pops in, then the plain text goes back */
  LM.pop=function(el){
    if(!el||still()) return; var o=el.querySelector(':scope>.vh'), t=(o||el).textContent; if(!t.trim()) return;
    clearTimeout(el._pop); el.textContent='';
    var sr=document.createElement('span'); sr.className='vh'; sr.textContent=t;
    var box=document.createElement('span'); box.setAttribute('aria-hidden','true');
    t.split(' ').forEach(function(w,i){ if(i) box.append(' '); var g=document.createElement('span'); g.style.whiteSpace='nowrap';
      Array.from(w).forEach(function(c){ var s=document.createElement('span'); s.className='lm-pop'; s.style.setProperty('--n',Math.min(box.querySelectorAll('.lm-pop').length+g.children.length,14)); s.textContent=c; g.appendChild(s); }); box.appendChild(g); });
    el.append(sr,box);
    el._pop=setTimeout(function(){ if(sr.parentNode===el) el.textContent=t; },1300);
  };

  var toastT;
  LM.toast=function(text){
    var h=host(), w=h.querySelector(':scope>.lm-toasts');
    if(!w){ w=document.createElement('div'); w.className='lm-toasts'; w.setAttribute('role','status'); h.appendChild(w); }
    clearTimeout(toastT); document.querySelectorAll('.lm-toast').forEach(function(x){ x.remove(); });
    setTimeout(function(){
      var t=document.createElement('div'), s=document.createElement('span'); t.className='lm-toast'; s.textContent=text; t.append(LM.check(),s); w.replaceChildren(t);
      toastT=setTimeout(function(){ t.classList.add('out'); setTimeout(function(){ t.remove(); },still()?0:220); },2600);
    },40);
  };

  LM.confetti=function(from){
    if(still()) return;
    var c=document.createElement('canvas'), x=c.getContext('2d'), W=innerWidth, H=innerHeight, r=from?from.getBoundingClientRect():{left:W/2,top:H/2,width:0,height:0};
    c.setAttribute('aria-hidden','true'); c.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:70'; c.width=W; c.height=H; host().appendChild(c);
    var P=[], COL=['#22d3ee','#34d399','#fbbf24','#f1f5fa','#fb923c'], t0=0;
    for(var i=0;i<70;i++){ var a=-Math.PI/2+(Math.random()-.5)*2.2, v=260+Math.random()*420; P.push([r.left+r.width/2,r.top+r.height/2,Math.cos(a)*v,Math.sin(a)*v,Math.random()*6,(Math.random()-.5)*14,COL[i%5],5+Math.random()*5]); }
    requestAnimationFrame(function draw(ts){
      if(!t0) t0=ts; var t=(ts-t0)/1000; x.clearRect(0,0,W,H);
      if(t>1.6||!c.isConnected){ c.remove(); return; }
      P.forEach(function(p){ var d=(1-Math.exp(-1.6*t))/1.6; x.save(); x.globalAlpha=Math.min(1,(1.6-t)*2); x.translate(p[0]+p[2]*d,p[1]+p[3]*d+420*t*t); x.rotate(p[4]+p[5]*t); x.fillStyle=p[6]; x.fillRect(-p[7]/2,-p[7]/4,p[7],p[7]/2); x.restore(); });
      requestAnimationFrame(draw);
    });
  };

  /* data-swap: new button text slides in. data-swap="copy" also trades a copy icon for a drawn check. */
  document.querySelectorAll('[data-swap]').forEach(function(b){
    var copy=b.getAttribute('data-swap')==='copy', opt={childList:true,characterData:true,subtree:true};
    function dress(first){
      var t=b.textContent, s=document.createElement('span'); s.className=first?'lm-t':'lm-t lm-in'; s.textContent=t; b.textContent='';
      if(copy){ var i=document.createElement('span'); i.className=first?'lm-i':'lm-i lm-in'; i.innerHTML=t==='Copied'?svg(CHECK,'lm-ck'):svg(COPY); b.appendChild(i); }
      b.appendChild(s);
    }
    var mo=new MutationObserver(function(){ mo.disconnect(); dress(); mo.observe(b,opt); });
    dress(true); mo.observe(b,opt);
  });

  /* Pictures: moving placeholder until the file arrives, then a soft fade in */
  document.querySelectorAll('main img[loading=lazy]').forEach(function(im){
    if(im.complete) return;
    im.classList.add('lm-sk');
    im.addEventListener('load',function(){ im.classList.remove('lm-sk'); im.classList.add('lm-got'); },{once:true});
    im.addEventListener('error',function(){ im.classList.remove('lm-sk'); },{once:true});
  });

  /* Home only: headings below the screen rise in when scrolled to */
  if(document.getElementById('fix')&&!still()&&window.IntersectionObserver){
    var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(!e.isIntersecting) return; var h=e.target; io.unobserve(h); h.classList.add('lm-go'); setTimeout(function(){ h.textContent=h._t; h.classList.remove('lm-go'); },1500); }); },{rootMargin:'0px 0px -8% 0px'});
    document.querySelectorAll('main h2').forEach(function(h){
      if(h.children.length||h.getBoundingClientRect().top<innerHeight) return;
      h._t=h.textContent; h.textContent='';
      h._t.trim().split(/\s+/).forEach(function(w,i){ if(i) h.append(' '); var s=document.createElement('span'); s.className='lm-w'; s.style.setProperty('--n',Math.min(i,10)); s.textContent=w; h.appendChild(s); });
      io.observe(h);
    });
  }

  /* Gooey plus button (computers) */
  var PHONE='(857) 244-1258', g=document.createElement('div'); g.className='goo'; g.setAttribute('role','region'); g.setAttribute('aria-label','Quick contact');
  g.innerHTML='<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="lmGoo"><feGaussianBlur in="SourceGraphic" stdDeviation="6" result="b"/><feColorMatrix in="b" values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 20 -9" result="g"/><feComposite in="SourceGraphic" in2="g" operator="atop"/></filter></svg>'+
    '<div class="goo-in"><button class="goo-t" type="button" aria-expanded="false" aria-controls="gooList" aria-label="Contact options">'+svg('<path d="M12 5v14M5 12h14"/>')+'</button>'+
    '<ul id="gooList"><li style="--n:1"><a href="'+(document.getElementById('fix')?'':'/')+'#fix">Get a quote</a></li><li style="--n:2"><a href="mailto:lamitechrepair@gmail.com">Email me</a></li><li style="--n:3"><button type="button">Copy my number</button></li></ul></div>';
  document.body.appendChild(g);
  var gt=g.querySelector('.goo-t');
  function goo(o){ g.toggleAttribute('data-open',o); gt.setAttribute('aria-expanded',o); g.querySelector('ul').inert=!o; }
  goo(false);
  gt.addEventListener('click',function(){ goo(!g.hasAttribute('data-open')); });
  g.querySelector('a').addEventListener('click',function(){ goo(false); });
  g.querySelector('li button').addEventListener('click',function(){
    function done(ok){ LM.toast(ok?PHONE+' copied':'Call or text '+PHONE); }
    try{ navigator.clipboard.writeText(PHONE).then(function(){ done(true); },function(){ done(false); }); }catch(x){ done(false); }
  });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&g.hasAttribute('data-open')&&!document.querySelector('dialog[open]')){ var f=g.contains(document.activeElement); goo(false); if(f) gt.focus(); } });
  document.addEventListener('click',function(e){ if(g.hasAttribute('data-open')&&!g.contains(e.target)&&!(e.target.closest&&e.target.closest('dialog'))) goo(false); });
  g.addEventListener('focusout',function(e){ if(e.relatedTarget&&!g.contains(e.relatedTarget)&&!e.relatedTarget.closest('dialog')) goo(false); });
})();

/* Count taps on Call, Text, Email and social buttons in Google Analytics */
document.addEventListener('click',function(e){
  var a=e.target.closest&&e.target.closest('a[href]'); if(!a||a.id==='mailApp'||typeof gtag!=='function') return;
  var h=a.getAttribute('href'), ev=null, where=a.closest('.callbar')?'phone_bar':(a.closest('header')?'header':(a.closest('section')||{}).id||'page');
  if(h.indexOf('tel:+18572441258')===0) ev='click_call';
  else if(h.indexOf('sms:')===0) ev='click_text';
  else if(h.indexOf('mailto:')===0) ev='click_email';
  else if(/facebook\.com/.test(h)) ev='click_facebook';
  else if(/yelp\.com/.test(h)) ev='click_yelp';
  else if(/g\.page\/r\//.test(h)) ev='click_google_review';
  else if(/maps\.apple\.com|google\.com\/maps/.test(h)) ev='click_maps';
  if(ev) gtag('event',ev,{link_location:where});
});

/* Bench photos open big in a pop-up */
(function(){
  var links=document.querySelectorAll('a.zoom'), d, from, at=0, down; if(!links.length||!window.HTMLDialogElement) return;
  function build(){
    d=document.createElement('dialog'); d.className='zoom-dlg'; d.setAttribute('aria-label','Photo');
    d.innerHTML='<figure><img alt=""><figcaption></figcaption></figure><button type="button" aria-label="Close photo">&times;</button>';
    document.body.appendChild(d);
    d.querySelector('button').addEventListener('click',function(){ d.close(); });
    d.addEventListener('pointerdown',function(e){ down=e.target; });
    d.addEventListener('click',function(e){ if(e.target===d&&down===d&&Date.now()-at>500) d.close(); });
    d.addEventListener('close',function(){ document.documentElement.classList.remove('locked'); from.focus({preventScroll:true}); });
  }
  links.forEach(function(a){ a.setAttribute('aria-haspopup','dialog'); a.addEventListener('click',function(e){
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey) return;
    e.preventDefault(); if(!d) build(); from=a; at=Date.now();
    var pic=a.parentNode.querySelector('img'), name=a.getAttribute('aria-label').replace('Open photo: ',''), im=d.querySelector('img');
    im.src=a.href; im.alt=pic.alt||name; d.querySelector('figcaption').textContent=name;
    document.documentElement.classList.add('locked'); d.showModal();
  }); });
})();
