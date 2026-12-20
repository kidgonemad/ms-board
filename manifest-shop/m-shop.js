(function(){
var jf=document.querySelector('[data-join]');if(jf)jf.addEventListener('submit',function(ev){ev.preventDefault();jf.reset();var m=document.querySelector('[data-join-msg]');if(m)m.textContent='■ you are on the list';});
var top=document.querySelector('.m-top');function st(){top&&top.classList.toggle('is-stuck',scrollY>8)}addEventListener('scroll',st,{passive:true});st();
var C=window.msDemoCart;if(!C)return;
var add=document.querySelector('[data-add]'),msg=document.querySelector('[data-msg]'),pick=add&&add.dataset.one||null;
document.querySelectorAll('.m-size:not([disabled])').forEach(function(b){b.addEventListener('click',function(){document.querySelectorAll('.m-size').forEach(function(x){x.classList.remove('is-on')});b.classList.add('is-on');pick=b.dataset.v;if(msg)msg.textContent='';});});
if(add)add.addEventListener('click',function(){if(!pick){msg.textContent='pick a size first';return;}C.add(pick,1);add.textContent='added to bag';setTimeout(function(){add.textContent='add to bag'},1600);});
var g=document.querySelector('.m-gal'),d=document.querySelectorAll('.m-dots i'),at=document.querySelector('[data-at]');
if(g)g.addEventListener('scroll',function(){var k=Math.round(g.scrollLeft/g.clientWidth);d.forEach(function(x,i){x.classList.toggle('on',i===k)});if(at)at.textContent=('0'+(k+1)).slice(-2)},{passive:true});
if('IntersectionObserver'in window){var io=new IntersectionObserver(function(es){es.forEach(function(en){en.target.classList.toggle('is-lit',en.isIntersecting)})},{rootMargin:'-35% 0px -35% 0px'});
document.querySelectorAll('.m-grid .m-card').forEach(function(c){io.observe(c)});}
var bag=document.querySelector('[data-bag]');
function draw(){if(!bag)return;var c=C.cart();if(!c.items.length){bag.innerHTML='<div class="m-panel"><p class="m-empty">■ bag is empty_</p></div><p style="margin-top:20px"><a class="m-cta" href="'+C.root+'">shop the pieces</a></p>';return;}
bag.innerHTML='<div class="m-panel">'+c.items.map(function(it,i){return '<div class="m-line"><a class="m-th" href="'+it.url+'"><img src="'+it.image+'" alt=""></a><div><a class="m-ln" href="'+it.url+'">'+it.product_title+'</a><div class="m-muted" style="margin-top:4px">'+(it.variant_title?'size '+it.variant_title:'one size')+'</div><div class="m-qty"><button data-l="'+(i+1)+'" data-q="'+(it.quantity-1)+'" aria-label="less">-</button><span>'+it.quantity+'</span><button data-l="'+(i+1)+'" data-q="'+(it.quantity+1)+'" aria-label="more">+</button></div></div><span>'+C.money(it.final_line_price)+'</span></div>';}).join('')+'</div>'+
'<div class="m-sum"><span>subtotal</span><span>'+C.money(c.total_price)+'</span></div><p class="m-muted" style="margin:0 0 16px">shipping and taxes at checkout</p><a class="m-cta" style="width:100%" href="'+C.root+'checkout/">checkout</a>';
bag.querySelectorAll('[data-l]').forEach(function(b){b.addEventListener('click',function(){C.change(+b.dataset.l,+b.dataset.q)})});}
function chip(){var n=C.cart().item_count||0;document.querySelectorAll('[data-bag-n]').forEach(function(b){b.classList.toggle('is-zero',!n)})}document.addEventListener('ms-bag',function(){draw();chip()});draw();chip();
})();