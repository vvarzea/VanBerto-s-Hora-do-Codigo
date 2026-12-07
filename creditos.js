/* Painel de créditos e licenças — botão «ℹ️ Créditos» no menu «Mais». Independente do app.js. */
(function(){
  var CSS='#vb-cred{position:fixed;inset:0;z-index:99999;display:none;align-items:center;justify-content:center;background:rgba(15,23,42,.6);padding:16px}'+
  '#vb-cred.on{display:flex}#vb-cred .box{background:#fff;color:#1e293b;max-width:560px;width:100%;max-height:85vh;overflow:auto;border-radius:18px;padding:22px 24px;box-shadow:0 12px 36px rgba(0,0,0,.35);font-family:Nunito,system-ui,sans-serif}'+
  'body.dark #vb-cred .box{background:#1e293b;color:#e2e8f0}#vb-cred h2{margin:0 0 4px}#vb-cred h3{margin:16px 0 4px;font-size:1rem}'+
  '#vb-cred ul{margin:4px 0;padding-left:20px;line-height:1.5}#vb-cred a{color:#6366f1}#vb-cred .x{float:right}';
  var HTML='<div class="box" role="dialog" aria-modal="true" aria-labelledby="vb-cred-t">'+
  '<button class="btn secondary small x" id="vb-cred-x">Fechar ✕</button><h2 id="vb-cred-t">Créditos</h2>'+
  '<p><b>Hora do Código · VanBerto\'s</b><br>© Prof.ª Vanda Várzea.</p>'+
  '<h3>Tecnologias</h3><ul>'+
  '<li><a href="https://threejs.org" target="_blank" rel="noopener">Three.js</a> — gráficos 3D (licença MIT)</li>'+
  '<li><a href="https://developers.google.com/blockly" target="_blank" rel="noopener">Blockly</a> — editor de blocos, Google (licença Apache 2.0)</li>'+
  '<li>Tipos de letra <a href="https://fonts.google.com" target="_blank" rel="noopener">Google Fonts</a>: Fredoka, Nunito e Nunito Sans (SIL Open Font License)</li></ul>'+
  '<h3>Som</h3><ul><li>Os efeitos sonoros foram gerados para este projeto e não dependem de serviços externos.</li></ul>'+
  '<h3>Modelos e ilustrações</h3><ul><li>Os cenários 3D e as personagens (VanBerto, fábricas, cão robô) foram criados para este projeto.</li></ul>'+
  '<p style="font-size:.85rem;opacity:.75">Todas as marcas e nomes pertencem aos respetivos donos.</p></div>';
  function init(){
    var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
    var o=document.createElement('div');o.id='vb-cred';o.innerHTML=HTML;document.body.appendChild(o);
    var btn=document.getElementById('btn-credits'),last;
    function open(){last=document.activeElement;o.classList.add('on');document.getElementById('vb-cred-x').focus();}
    function close(){o.classList.remove('on');if(last&&last.focus)last.focus();}
    if(btn)btn.addEventListener('click',open);
    document.getElementById('vb-cred-x').addEventListener('click',close);
    o.addEventListener('click',function(e){if(e.target===o)close();});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&o.classList.contains('on'))close();});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
