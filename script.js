(function(){
  if(!/[?&]static/.test(location.search))document.documentElement.classList.add("js")
})();
(function(){var q=new URLSearchParams(location.search).get('sh');if(q)document.documentElement.style.setProperty('--sh',q+'px')})();

(function(){
  var html=document.documentElement;
  document.querySelectorAll('[data-stagger]').forEach(function(g){
    Array.prototype.forEach.call(g.children,function(c,i){c.style.transitionDelay=(Math.min(i,6)*0.06)+'s'});
  });

  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  function split(el){
    var text=el.textContent;el.setAttribute('aria-label',text);el.textContent='';
    var chars=[];
    text.split(/(\s+)/).forEach(function(part){
      if(!part)return;
      if(/^\s+$/.test(part)){el.appendChild(document.createTextNode(part));return}
      var w=document.createElement('span');w.className='w';w.setAttribute('aria-hidden','true');
      for(var i=0;i<part.length;i++){var c=document.createElement('span');c.className='c';c.textContent=part[i];w.appendChild(c);chars.push(c)}
      el.appendChild(w);
    });
    return chars;
  }
  var groups=[];
  document.querySelectorAll('[data-typegroup]').forEach(function(g){
    groups.push({g:g,items:Array.prototype.map.call(g.querySelectorAll('[data-type]'),function(el){return{el:el,chars:split(el)}})});
  });
  function typeGroup(g){
    var grp=groups.filter(function(x){return x.g===g})[0];if(!grp||grp.started)return;grp.started=true;
    var links=g.querySelector('.typed-links');
    if(reduce){grp.items.forEach(function(it){it.chars.forEach(function(c){c.classList.add('on')})});if(links)links.classList.add('in');return}
    var caret=document.createElement('span');caret.className='caret';caret.setAttribute('aria-hidden','true');
    var item=0,idx=0;
    function step(){
      var it=grp.items[item];
      if(!it){caret.classList.add('done');if(links)links.classList.add('in');return}
      var c=it.chars[idx];
      c.classList.add('on');c.parentNode.insertBefore(caret,c.nextSibling);
      idx++;
      var ch=c.textContent,wait=42+Math.random()*38;
      if(/[?.,]/.test(ch))wait=260;
      if(idx>=it.chars.length){item++;idx=0;wait=420}
      setTimeout(step,wait);
    }
    setTimeout(step,250);
  }
  function startSmil(el){
    if(reduce)return;
    el.querySelectorAll('animate[data-start]').forEach(function(a){
      if(a.dataset.on)return;a.dataset.on='1';
      setTimeout(function(){try{a.beginElement()}catch(err){}},parseFloat(a.getAttribute('data-start'))*1000);
    });
  }
  var targets=Array.prototype.slice.call(document.querySelectorAll('[data-r],[data-mask],[data-stagger],[data-draw],[data-ink],[data-typegroup],section'));
  var clipOf=new Map();
  document.querySelectorAll('[data-clip]').forEach(function(c){var p=c.parentNode;clipOf.set(p,(clipOf.get(p)||[]).concat(c));targets.push(p)});
  if(!('IntersectionObserver' in window)){targets.forEach(function(t){t.classList.add('in')});document.querySelectorAll('[data-clip]').forEach(function(c){c.classList.add('in')});return}
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');startSmil(e.target);if(e.target.hasAttribute('data-typegroup'))typeGroup(e.target);(clipOf.get(e.target)||[]).forEach(function(c){c.classList.add('in')});io.unobserve(e.target)}});
  },{rootMargin:'0px 0px -12% 0px',threshold:0.15});
  var hero=document.querySelectorAll('.hero [data-r],.hero [data-mask],.hero [data-draw],.hero [data-ink],[data-hero]');
  (document.fonts?document.fonts.ready:Promise.resolve()).then(function(){
    requestAnimationFrame(function(){hero.forEach(function(h){h.classList.add('in')})});
  });
  targets.forEach(function(t){if(!t.closest('.hero'))io.observe(t)});
  var liveIO=new IntersectionObserver(function(es){es.forEach(function(e){
    e.target.classList.toggle('live',e.isIntersecting);
    e.target.querySelectorAll('svg').forEach(function(v){if(v.querySelector('animate')&&v.pauseAnimations){if(e.isIntersecting)v.unpauseAnimations();else v.pauseAnimations()}});
  })});
  document.querySelectorAll('[data-live]').forEach(function(el){liveIO.observe(el)});
})();

(function(){   // a short black ink line follows the mouse and fades away
  if(!window.matchMedia||!matchMedia('(hover:hover) and (pointer:fine)').matches)return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var c=document.createElement('canvas');c.className='trail';c.setAttribute('aria-hidden','true');document.body.appendChild(c);
  var x=c.getContext('2d'),dpr=1,pts=[],raf=0,LIFE=550;
  function size(){dpr=Math.min(2,window.devicePixelRatio||1);c.width=innerWidth*dpr;c.height=innerHeight*dpr}
  size();window.addEventListener('resize',size);
  window.addEventListener('pointermove',function(e){
    if(e.pointerType!=='mouse')return;
    var now=performance.now(),l=pts[pts.length-1];
    if(!l||Math.abs(l.x-e.clientX)+Math.abs(l.y-e.clientY)>1.5)pts.push({x:e.clientX,y:e.clientY,t:now});
    if(!raf)raf=requestAnimationFrame(draw);
  },{passive:true});
  document.addEventListener('mouseleave',function(){pts=[]});
  function draw(){
    raf=0;var now=performance.now();
    while(pts.length&&now-pts[0].t>LIFE)pts.shift();
    x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,innerWidth,innerHeight);
    x.lineCap='round';x.lineJoin='round';x.strokeStyle='#0A0A0A';
    for(var i=1;i<pts.length;i++){
      var a=pts[i-1],b=pts[i],k=1-(now-b.t)/LIFE;
      x.globalAlpha=Math.max(0,k);x.lineWidth=1.2+4.4*k;
      x.beginPath();
      if(i>1){var p=pts[i-2];x.moveTo((p.x+a.x)/2,(p.y+a.y)/2);x.quadraticCurveTo(a.x,a.y,(a.x+b.x)/2,(a.y+b.y)/2)}
      else{x.moveTo(a.x,a.y);x.lineTo(b.x,b.y)}
      x.stroke();
    }
    x.globalAlpha=1;
    if(pts.length)raf=requestAnimationFrame(draw);
  }
})();

(function(){   // contact form: opens the visitor's mail app with the message filled in
  var f=document.querySelector('.cform');if(!f)return;
  var st=f.querySelector('.cf-status'),btn=f.querySelector('.cf-send');
  f.addEventListener('submit',function(e){
    e.preventDefault();
    if(f._honey.value)return;
    var n=f.name.value,em=f.email.value,m=f.message.value;
    var body='Name: '+n+'\nEmail: '+em+'\n\n'+m;
    var url='mailto:ahmed0120120123@gmail.com?subject='+encodeURIComponent('Message from your portfolio')+'&body='+encodeURIComponent(body);
    st.textContent='Opening your mail app\u2026';
    window.location.href=url;
    setTimeout(function(){st.textContent='If nothing opened, email ahmed0120120123@gmail.com directly.'},1200);
  });
})();

(function(){   // nav: mark the section in view
  var items=[].slice.call(document.querySelectorAll('.navlinks li'));
  var ids=items.map(function(li){return li.querySelector('a').getAttribute('href').slice(1)});
  function mark(){
    var y=window.scrollY+window.innerHeight*.35;
    var best=-1,bt=-1;ids.forEach(function(id,i){var el=document.getElementById(id);if(!el)return;var t=el.getBoundingClientRect().top+window.scrollY;if(t<=y&&t>bt){bt=t;best=i}});
    items.forEach(function(li,i){li.classList.toggle('on',i===best)});
  }
  window.addEventListener('scroll',mark,{passive:true});window.addEventListener('load',mark);mark();
})();

(function(){   // mobile menu
  var b=document.querySelector('.menu'),ul=document.getElementById('navlinks');if(!b||!ul)return;
  function set(o){b.setAttribute('aria-expanded',o?'true':'false');ul.classList.toggle('open',o);document.documentElement.classList.toggle('menu-lock',o)}
  b.addEventListener('click',function(){set(b.getAttribute('aria-expanded')!=='true')});
  ul.addEventListener('click',function(e){if(e.target.closest('a'))set(false)});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')set(false)});
  document.addEventListener('click',function(e){if(!e.target.closest('nav'))set(false)});
  window.addEventListener('resize',function(){if(innerWidth>860)set(false)});
})();

(function(){
  document.querySelectorAll('[data-write]').forEach(function(a){a.addEventListener('click',function(){
    var f=document.querySelector('.note-form input[name=name]');if(f)setTimeout(function(){f.focus({preventScroll:true})},700);
  })});
  var qs=document.querySelectorAll('.qa');
  qs.forEach(function(d){d.addEventListener('toggle',function(){if(d.open)qs.forEach(function(o){if(o!==d)o.open=false})})});
})();
