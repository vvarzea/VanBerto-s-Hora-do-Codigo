/* VanBerto's · experiência do aluno nos jogos de blocos (carregado depois do vb-extras.js):
   1) barra de ação sempre visível (mensagem + ▶ Executar)   2) definições recolhidas em «⚙️ Definições»
   3) primeira missão guiada (só da primeira vez)            4) ecrã «A preparar…» */
(function(){
 var game=(location.pathname.split('/').pop()||'').replace('.html','');
 var $=function(s){return document.querySelector(s)};
 function store(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}

 function bar(){
  var go=$('#go'),msg=$('#msg');if(!go||$('.vb-bar'))return;
  var row=go.parentElement,b=document.createElement('div');b.className='vb-bar';
  row.parentElement.insertBefore(b,row);if(msg)b.appendChild(msg);b.appendChild(row);
  var era=$('#era');if(era)era.dataset.vbSet='1';
 }
 function settings(){
  var nm=$('#nm'),srow=nm&&nm.closest('.row');if(!srow||$('#vb-set'))return;
  var panel=document.createElement('div');panel.id='vb-set';
  var keep=['sp','stp','snd'];
  Array.prototype.slice.call(srow.children).forEach(function(l){
   var inp=l.querySelector&&l.querySelector('input,select');
   if(inp&&keep.indexOf(inp.id)<0)panel.appendChild(l);
  });
  var era=$('#era');if(era){era.style.marginLeft='auto';panel.appendChild(era)}
  var btn=document.createElement('button');btn.id='vb-set-btn';btn.type='button';btn.textContent='⚙️ Definições';
  btn.setAttribute('aria-expanded','false');btn.setAttribute('aria-controls','vb-set');
  btn.onclick=function(){var on=panel.classList.toggle('on');btn.setAttribute('aria-expanded',on)};
  srow.appendChild(btn);srow.insertAdjacentElement('afterend',panel);
 }

 /* ----- primeira missão guiada ----- */
 var step=0,ring,tip,timer;
 function rect(el){var r=el.getBoundingClientRect();return r.width?r:null}
 function mk(txt,btn){var t=document.createElement('div');t.className='vb-coach';t.setAttribute('role','status');t.innerHTML='<span>'+txt+'</span><br>';
  var b=document.createElement('button');b.textContent=btn||'Já sei, obrigado';b.onclick=endCoach;t.appendChild(b);document.body.appendChild(t);return t}
 function place(target,txt,side){
  if(!ring){ring=document.createElement('div');ring.className='vb-ring';document.body.appendChild(ring)}
  var r=rect(target);if(!r){ring.style.display='none';if(tip)tip.style.display='none';return}
  ring.style.cssText+=';display:block;left:'+(r.left-5)+'px;top:'+(r.top-5)+'px;width:'+(r.width+10)+'px;height:'+(r.height+10)+'px';
  if(!tip||tip.dataset.s!=step){if(tip)tip.remove();tip=mk(txt);tip.dataset.s=step}
  tip.style.display='';tip.classList.toggle('up',side==='up');
  if(side==='up'){tip.style.left=Math.max(8,r.left)+'px';tip.style.top=(r.top-tip.offsetHeight-16)+'px'}
  else{tip.style.left=Math.min(innerWidth-246,r.right+18)+'px';tip.style.top=Math.max(8,r.top+62)+'px'}
 }
 function firstFlyoutBlock(){var f=document.querySelector('.blocklyFlyout .blocklyDraggable');return f}
 function blocks(){return parseInt(($('#bc')||{}).textContent,10)||0}
 function tick(){
  if(typeof cy==='undefined'||cy!==0||lv!==0){endCoach(true);return}
  if(step===0){var f=firstFlyoutBlock();if(f)place(f,'👋 Olá! Arrasta este bloco para o espaço ao lado, <b>debaixo</b> do bloco castanho «quando carregar».');if(blocks()>0){step=1}}
  else if(step===1){var g=$('#go');place(g,'Muito bem! Agora carrega em <b>▶ Executar</b> e vê o que acontece.','up')}
 }
 function endCoach(silent){clearInterval(timer);if(ring)ring.remove();if(tip)tip.remove();ring=tip=null;store('vb-coach-'+game,'1')}
 function coach(){
  if(store('vb-coach-'+game)||typeof cy==='undefined'||cy!==0||lv!==0)return;
  var go=$('#go');if(go)go.addEventListener('click',function(){if(step===1)endCoach()});
  timer=setInterval(tick,350);
  window.addEventListener('resize',function(){if(tip){tip.remove();tip=null}});
 }

 function splash(){var l=$('#vb-load');if(!l)return;
  function off(){setTimeout(function(){l.classList.add('off');setTimeout(function(){l.remove()},600)},350)}
  if(document.readyState==='complete')off();else window.addEventListener('load',off);
  setTimeout(off,6000)}

 function init(){try{bar();settings()}catch(e){console.error(e)}
  setTimeout(function(){try{coach()}catch(e){}},1200);splash()}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
