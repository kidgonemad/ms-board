/* Motion layer for /burn/: same text, more movement. Runs after the app has drawn the page. */
(function(){
var d=document,H=d.documentElement,B='/ms-board/burn';
if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
H.classList.add('mo');setTimeout(function(){H.classList.add('mo-go');},2500);
function vh(){return innerHeight||H.clientHeight;}
function clamp(v,a,b){return v<a?a:v>b?b:v;}

/* split a heading's words into masks so each word can rise on its own (keeps inner spans and no-break spaces) */
function split(el){if(el.getAttribute('data-mo-split'))return;el.setAttribute('data-mo-split','1');var n=0;
(function walk(node){var kids=[].slice.call(node.childNodes);kids.forEach(function(k){
if(k.nodeType===3){var parts=k.nodeValue.split(/( +)/),f=d.createDocumentFragment();parts.forEach(function(p){if(!p)return;
if(/^ +$/.test(p)){f.appendChild(d.createTextNode(p));return;}
var w=d.createElement('span');w.className='mo-w';var i=d.createElement('span');i.className='mo-wi';i.style.setProperty('--n',n++);i.textContent=p;w.appendChild(i);f.appendChild(w);});
node.replaceChild(f,k);}
else if(k.nodeType===1&&!/^(SVG|IMG|BR)$/.test(k.tagName))walk(k);});})(el);
el.style.setProperty('--words',n);return el;}

var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('mo-in');io.unobserve(e.target);}});},{rootMargin:'0px 0px -10% 0px'});
var Q=[];function watch(el){el.classList.remove('rv');Q.push(el);}

function start(){var app=d.getElementById('bts-app');if(!app)return;H.classList.add('mo-set');
/* headlines */
[].forEach.call(app.querySelectorAll('h1,section h2'),function(h){split(h);h.classList.add('mo-words');watch(h);});
/* the line under a headline follows it */
[].forEach.call(app.querySelectorAll('.hero-h1~p,.big-h1~p,.pdp-h1+p'),function(p){p.classList.add('mo-up');watch(p);});
[].forEach.call(app.querySelectorAll('.hero-h1~div'),function(p){p.classList.add('mo-pop');watch(p);});
/* big cards open from a smaller frame, their photo settles */
[].forEach.call(app.querySelectorAll('section .card:not(.tile):not(.paircard):not(.bagl):not(.bags)'),function(c){c.classList.add('mo-clip');c.style.setProperty('--r',getComputedStyle(c).borderTopLeftRadius||'18px');watch(c);});
/* lineup tiles cascade */
[].forEach.call(app.querySelectorAll('.rail'),function(r){r.classList.remove('rv');[].forEach.call(r.children,function(t,i){t.classList.add('mo-tile');t.style.setProperty('--i',i);});Q.push(r);});
/* details, feature rows, size buttons */
[].forEach.call(app.querySelectorAll('.grid3>div,.feat,.perks li,.pdl li'),function(x,i){x.classList.add('mo-up');x.style.setProperty('--i',i%6);watch(x);});
[].forEach.call(app.querySelectorAll('.szs'),function(s){[].forEach.call(s.children,function(b,i){b.style.setProperty('--i',i);});s.classList.add('mo-szs');watch(s);});
[].forEach.call(app.querySelectorAll('.buyrow,.rev'),function(x){x.classList.add('mo-up');watch(x);});
/* ribbon slides down */
var rb=app.firstElementChild;if(rb&&rb.tagName==='DIV'&&/New:/.test(rb.textContent))rb.classList.add('mo-ribbon');
void app.offsetHeight;Q.forEach(function(el){getComputedStyle(el).opacity;});H.classList.remove('mo-set');H.classList.add('mo-go');void app.offsetHeight;Q.forEach(function(el){io.observe(el);});Q=[];
scroll();}

/* scroll-linked: hero card zoom, photo drift */
var hero=null,drift=[],tk=false;
function scroll(){if(tk)return;tk=true;requestAnimationFrame(function(){tk=false;var V=vh();
if(hero===null){hero=d.querySelector('#bts-app a.herolink')||false;drift=[].slice.call(d.querySelectorAll('#bts-app .dk-img,#bts-app .duo-img,#bts-app section .card>img.bts-nowarm'));}
if(hero){var r=hero.getBoundingClientRect(),p=clamp((V-r.top)/(V*.85),0,1),e=1-Math.pow(1-p,3);hero.style.setProperty('--hs',(.86+.14*e).toFixed(4));var im=hero.querySelector('img');if(im)im.style.transform='scale('+(1.12-.12*e).toFixed(4)+')';}
drift.forEach(function(im){var r=im.getBoundingClientRect();if(r.bottom<0||r.top>V)return;var c=(r.top+r.height/2-V/2)/V;if(im.classList.contains('dk-img')){var q=clamp((V-r.top)/(V*.9),0,1),k=1-Math.pow(1-q,3);im.style.transform='translate3d(0,'+(40*(1-k)).toFixed(1)+'px,0) scale('+(.86+.14*k).toFixed(4)+') rotate('+(-6*(1-k)).toFixed(2)+'deg)';im.style.opacity=(.25+.75*k).toFixed(3);return;}im.style.transform='translate3d(0,'+(c*-34).toFixed(1)+'px,0) scale(1.06)';});});}
addEventListener('scroll',scroll,{passive:true});addEventListener('resize',function(){hero=null;scroll();});

/* bag count springs when it changes */
function bagBump(){[].forEach.call(d.querySelectorAll('.bts-cartn'),function(n){var last=n.textContent;new MutationObserver(function(){if(n.textContent!==last&&+n.textContent>(+last||0)){var a=n.closest('.bts-baglink')||n;a.classList.remove('mo-bump');void a.offsetWidth;a.classList.add('mo-bump');}last=n.textContent;}).observe(n,{childList:true,characterData:true,subtree:true});});}

/* page to page: the page lifts away, the next one rises in */
d.addEventListener('click',function(e){if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;var a=e.target.closest&&e.target.closest('a[href]');if(!a||a.target)return;
var u=new URL(a.href,location.href);if(u.origin!==location.origin||u.pathname.indexOf(B)!==0||(u.pathname===location.pathname&&u.hash))return;
e.preventDefault();H.classList.add('mo-leave');setTimeout(function(){location.href=u.href;},260);},false);
d.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-href]');if(t&&!e.target.closest('a,button')&&t.closest('.bts')&&!t.getAttribute('data-act')){H.classList.add('mo-leave');}},true);
addEventListener('pageshow',function(e){if(e.persisted)H.classList.remove('mo-leave');});

function go(){start();bagBump();
/* the hero waits for the password screen to lift */
if(H.classList.contains('ms-lock')){H.classList.add('mo-hold');var mo=new MutationObserver(function(){if(!H.classList.contains('ms-lock')){mo.disconnect();setTimeout(function(){H.classList.remove('mo-hold');},120);}});mo.observe(H,{attributes:true,attributeFilter:['class']});}}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',function(){setTimeout(go,0);});else setTimeout(go,0);
})();
