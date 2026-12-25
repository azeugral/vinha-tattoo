(function(){
"use strict";
var $=function(s){return document.querySelector(s)},$$=function(s){return [].slice.call(document.querySelectorAll(s))};
var topo=$('.topo');
function rolou(){topo.classList.toggle('rolou',scrollY>innerHeight*.6)}
addEventListener('scroll',rolou,{passive:true});rolou();

/* filtros e "Ver mais" */
var obras=$$('.obra'),mais=$('#mais'),filtro='todos',limite=24;
function mostra(){
  var n=0;
  obras.forEach(function(o){var ok=filtro==='todos'||o.dataset.c===filtro;if(ok)n++;o.hidden=!ok||n>limite});
  mais.hidden=n<=limite;
}
$$('.filtros button').forEach(function(b){b.addEventListener('click',function(){
  $$('.filtros button').forEach(function(x){x.classList.remove('on')});b.classList.add('on');filtro=b.dataset.f;limite=24;mostra();
})});
mais.addEventListener('click',function(){limite+=24;mostra()});
mostra();

/* temas: filtra a grade e desce até ela */
$$('[data-ir]').forEach(function(b){b.addEventListener('click',function(){
  $('.filtros [data-f="'+b.dataset.ir+'"]').click();$('#trabalhos').scrollIntoView();
})});

/* foto ampliada */
var luz=$('#luz'),peca='',arte=false;
$$('button.mold[data-g]').forEach(function(b){b.addEventListener('click',function(){
  peca=b.dataset.t;arte=!!b.dataset.arte;$('#luzimg').src=b.dataset.g;$('#luzimg').alt=peca;$('#luzt').textContent=peca;luz.showModal();
})});
$('#fecha').addEventListener('click',function(){luz.close()});
luz.addEventListener('click',function(e){if(e.target===luz)luz.close()});
$('#quero').addEventListener('click',function(){
  luz.close();pede(arte?'Quero a arte disponível "'+peca+'".':'Quero uma peça como "'+peca+'", do seu portfólio.');
});
$$('.quer').forEach(function(b){b.addEventListener('click',function(){pede('Quero a arte disponível "'+b.dataset.t+'".')})});
function pede(t){$('#ideia').value=t;$('#marcar').scrollIntoView()}

/* pedido pelo WhatsApp */
var form=$('#form');
form.addEventListener('submit',function(e){
  e.preventDefault();
  var f=new FormData(form),v=function(k){return String(f.get(k)||'').trim()};
  var erro=$('#erro');
  if(!v('nome')){erro.hidden=false;$('#nome').focus();return}
  erro.hidden=true;
  var m=['Olá, Vinha! Sou *'+v('nome')+'* e quero um orçamento.','',
    '*Tema:* '+v('tema'),'*Cobertura:* '+v('cobertura'),'*Lugar do corpo:* '+(v('local')||'a definir'),
    '*Tamanho:* '+v('tamanho'),'*Disponibilidade:* '+v('quando'),'*Ideia:* '+(v('ideia')||'quero conversar'),'','(pedido enviado pelo site)'].join('\n');
  window.open('https://wa.me/5521969433194?text='+encodeURIComponent(m),'_blank','noopener');
});

/* subida leve ao rolar */
if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
  var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add('visto');io.unobserve(x.target)}})},{rootMargin:'0px 0px -5% 0px'});
  $$('section h2,.sub,.artes li,.ama li,.emb,.sobre,blockquote,.passos li').forEach(function(el){el.classList.add('sobe');io.observe(el)});
}
})();
