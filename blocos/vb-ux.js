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
  var keepL=keep.map(function(id){var e=document.getElementById(id);return e&&e.closest('label')}).filter(Boolean);
  var mq=window.matchMedia('(max-width:600px)');
  function lay(){keepL.forEach(function(l){if(mq.matches)panel.insertBefore(l,panel.firstChild);else srow.insertBefore(l,btn)})}
  lay();(mq.addEventListener?mq.addEventListener('change',lay):mq.addListener(lay));
 }
 /* botões secundários: guardar só o ícone em ecrãs estreitos */
 function shortLabels(){['clr','rst'].forEach(function(id){var b=document.getElementById(id);if(!b)return;
  var m=b.textContent.match(/^(\S+)\s+(.+)$/);if(m){b.setAttribute('aria-label',m[2]);b.innerHTML=m[1]+'<span class="t"> '+m[2]+'</span>'}})}
 /* cabeçalho: dentro do menu fica escondido (o menu já tem o título); sozinho ganha «← Menu» */
 function header(){
  var embedded=false;try{embedded=window.self!==window.top}catch(e){embedded=true}
  if(embedded){document.body.classList.add('vb-embedded');return}
  var h=document.querySelector('.w>header');if(!h||$('#vb-menu'))return;h.classList.add('vb-hd');
  var a=document.createElement('a');a.id='vb-menu';a.href='../index.html';a.textContent='← Menu';h.appendChild(a);
 }

 /* ----- cartão da missão (por baixo da cena) ----- */
 function emo(k){try{var n=NAME[k];if(!n)return k==='P'?'🎨?':null;var m=n.match(/^\S+/u);return m?m[0]:null}catch(e){return null}}
 function stars(){try{var P=JSON.parse(localStorage.getItem(KEY));var n=P&&P.d&&P.d[cy+'-'+lv]||0;return '⭐'.repeat(n)+'☆'.repeat(Math.max(0,3-n))}catch(e){return '☆☆☆'}}
 function renderCard(){
  var c=$('#vb-card'),mis=$('#mis');if(!c||!mis)return;
  var g=null;try{g=CY[cy].lv[lv].g}catch(e){}
  var chain=[];if(g&&g.length){var prev=null,n=0;g.concat([null]).forEach(function(k){if(k===prev){n++;return}if(prev!==null){var e=emo(prev);if(e)chain.push(e+(n>1?'×'+n:''))}prev=k;n=1})}
  c.querySelector('.t').textContent=(mis.textContent||'').trim();
  c.querySelector('.s').textContent=stars();
  c.querySelector('.k b').textContent='Missão '+(lv+1);
  var gl=c.querySelector('.g');gl.innerHTML=chain.map(function(x,i){return (i?'<i>→</i>':'')+'<span style="animation-delay:'+(i*.05)+'s">'+x+'</span>'}).join('');
  gl.style.display=chain.length?'flex':'none';
 }
 function missionCard(){
  var stg=$('.stg'),mis=$('#mis');if(!stg||!mis||$('#vb-card'))return;
  var c=document.createElement('div');c.id='vb-card';c.innerHTML='<div class="k"><b></b><span class="s"></span></div><div class="t"></div><div class="g"></div>';
  stg.appendChild(c);document.body.classList.add('vb-card-on');
  var ob=new MutationObserver(function(){renderCard()});ob.observe(mis,{childList:true,characterData:true,subtree:true});
  var lvs=$('#lvs');if(lvs)ob.observe(lvs,{childList:true,subtree:true});renderCard();
 }
 /* ----- celebração ao cumprir a missão ----- */
 var MED=[{id:'first',n:1,e:'🥇',t:'Primeira missão cumprida!'},{id:'m5',n:5,e:'🏅',t:'5 missões cumpridas!'},{id:'m10',n:10,e:'🏆',t:'10 missões cumpridas!'},{id:'m20',n:20,e:'🚀',t:'20 missões! És um craque!'}];
 var KEY={fabrica:'vbf',natal:'vbn','casa-cao':'vbc'}[game];
 function done(){try{var P=JSON.parse(localStorage.getItem(KEY));return P&&P.d?Object.keys(P.d).length:0}catch(e){return 0}}
 var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
 function confetti(r){
  if(reduce)return;var c=document.createElement('canvas');c.id='vb-fx';c.width=r.width;c.height=r.height;c.style.cssText='left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px';
  document.body.appendChild(c);var g=c.getContext('2d'),cols=['#ffd23f','#ff6b6b','#2ee6a6','#4cc9f0','#7c3aed','#fff'],P=[];
  for(var i=0;i<70;i++)P.push({x:Math.random()*c.width,y:-10-Math.random()*c.height*.5,vx:(Math.random()-.5)*2.4,vy:2+Math.random()*3,s:5+Math.random()*6,a:Math.random()*6,va:(Math.random()-.5)*.4,c:cols[i%cols.length]});
  var t0=performance.now();(function f(t){var k=t-t0;g.clearRect(0,0,c.width,c.height);
   P.forEach(function(p){p.x+=p.vx;p.y+=p.vy;p.a+=p.va;g.save();g.translate(p.x,p.y);g.rotate(p.a);g.fillStyle=p.c;g.fillRect(-p.s/2,-p.s/3,p.s,p.s*.66);g.restore()});
   if(k<2600)requestAnimationFrame(f);else c.remove()})(t0)}
 function robot(txt){var b=$('#fixedRobotBubble'),r=$('#fixed-robot-cv');
  if(r){r.classList.remove('bounce');void r.offsetWidth;r.classList.add('bounce')}
  if(b){b.textContent=txt;b.classList.add('show');setTimeout(function(){b.classList.remove('show')},4200)}}
 function medal(){var n=done(),seen={};try{seen=JSON.parse(localStorage.getItem('vb-medals')||'{}')}catch(e){}
  var m=MED.filter(function(x){return n>=x.n&&!seen[x.id]})[0];if(!m)return;seen[m.id]=1;store('vb-medals',JSON.stringify(seen));
  setTimeout(function(){var d=document.createElement('div');d.id='vb-medal';d.setAttribute('role','status');d.innerHTML='<span class="m">'+m.e+'</span><span>'+m.t+'</span>';document.body.appendChild(d);setTimeout(function(){d.remove()},4200)},2600)}
 function celebrate(stars){
  var st=$('.stage'),r=st?st.getBoundingClientRect():{left:0,top:0,width:innerWidth,height:300};
  confetti(r);
  var w=document.createElement('div');w.id='vb-win';w.setAttribute('aria-hidden','true');w.style.top=(r.top+r.height/2-50)+'px';w.style.left=r.left+'px';w.style.right='auto';w.style.width=r.width+'px';
  var s='';for(var i=0;i<3;i++)s+='<i class="'+(i<stars?'':'dim')+'" style="animation-delay:'+(i*.25)+'s">⭐</i>';
  var tx=stars>=3?'Perfeito!':stars===2?'Muito bem!':'Conseguiste!';
  w.innerHTML='<div class="st">'+s+'</div><div class="tx">'+tx+'</div>';document.body.appendChild(w);
  setTimeout(function(){w.remove()},2800);
  robot(stars>=3?'Uau! Três estrelas! 🌟':stars===2?'Muito bem! Consegues com menos blocos? 🤔':'Missão cumprida! 🎉');
  medal();
 }
 function watch(){var m=$('#msg');if(!m)return;var was=false;
  new MutationObserver(function(){var t=m.textContent||'',now=/Missão cumprida/.test(t);
   if(now&&!was){celebrate((t.match(/⭐/g)||[]).length)}was=now}).observe(m,{childList:true,characterData:true,subtree:true})}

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
  setTimeout(off,3500)}

 function init(){try{document.body.classList.add('vb-g-'+game);header();missionCard();bar();settings();shortLabels();watch()}catch(e){console.error(e)}
  setTimeout(function(){try{coach()}catch(e){}},1200);splash()}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
