(function(){
var C=window.msDemoCart;if(!C)return;
var add=document.querySelector('[data-add]'),msg=document.querySelector('[data-msg]'),pick=add&&add.dataset.one||null;
document.querySelectorAll('.m-size:not([disabled])').forEach(function(b){b.addEventListener('click',function(){document.querySelectorAll('.m-size').forEach(function(x){x.classList.remove('is-on')});b.classList.add('is-on');pick=b.dataset.v;if(msg)msg.textContent='';});});
if(add)add.addEventListener('click',function(){if(!pick){msg.textContent='pick a size first';return;}C.add(pick,1);add.textContent='added to bag';setTimeout(function(){add.textContent='add to bag'},1600);});
var g=document.querySelector('.m-gal'),d=document.querySelectorAll('.m-dots i');
if(g&&d.length)g.addEventListener('scroll',function(){var k=Math.round(g.scrollLeft/(g.firstElementChild.offsetWidth+10));d.forEach(function(x,i){x.classList.toggle('on',i===k)})},{passive:true});
var bag=document.querySelector('[data-bag]');
function draw(){if(!bag)return;var c=C.cart();if(!c.items.length){bag.innerHTML='<p class="m-empty">■ bag is empty_</p><a class="m-btn m-btn--ghost" style="max-width:320px" href="'+C.root+'">back to the archive</a>';return;}
bag.innerHTML='<div class="m-lines">'+c.items.map(function(it,i){return '<div class="m-line"><a class="m-frame" href="'+it.url+'"><img src="'+it.image+'" alt=""></a><div><a href="'+it.url+'">'+it.product_title+'</a><div style="opacity:.5">'+(it.variant_title||'one size')+'</div><div class="m-qty"><button data-l="'+(i+1)+'" data-q="'+(it.quantity-1)+'">-</button><span>'+it.quantity+'</span><button data-l="'+(i+1)+'" data-q="'+(it.quantity+1)+'">+</button></div></div><span>'+C.money(it.final_line_price)+'</span></div>';}).join('')+'</div>'+
'<div class="m-sum"><span>subtotal</span><span>'+C.money(c.total_price)+'</span></div><p class="m-meta">shipping and taxes at checkout</p><a class="m-btn" href="'+C.root+'checkout/">checkout</a>';
bag.querySelectorAll('[data-l]').forEach(function(b){b.addEventListener('click',function(){C.change(+b.dataset.l,+b.dataset.q)})});}
document.addEventListener('ms-bag',draw);draw();
})();