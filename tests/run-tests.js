// Testes do jogo — corre com:  node tests/run-tests.js
const fs=require('fs'),path=require('path');
const R=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
let fail=0; const ok=(c,m)=>{ if(!c){fail++;console.error('✗',m);} else console.log('✓',m); };

// 1) as duas implementações da regra das estrelas têm de dar o mesmo resultado
const app=R('app.js');
const cs=app.match(/function computeStars\([^)]*\)\{.*\}\n/)[0];
const computeStars=new Function(cs+';return computeStars;')();
const win={}; new Function('window',R('blocos/vb-core.js'))(win);
let same=true;
for(let o=1;o<=20;o++)for(let u=1;u<=40;u++) if(computeStars(u,o)!==win.VB.stars(u,o)) same=false;
ok(same,'computeStars (app.js) == VB.stars (vb-core.js)');
ok(computeStars(2,2)===3&&computeStars(3,2)===2&&computeStars(4,2)===1,'ótimo 2: 3★ até 2, 2★ até 3, 1★ acima');
ok(computeStars(9,9)===3&&computeStars(12,9)===2&&computeStars(13,9)===1,'ótimo 9: 2★ até 12');
ok(computeStars(5,null)===1&&computeStars(5,Infinity)===1,'sem ótimo conhecido → 1★ (sem erro)');

// 2) os três jogos usam a regra comum e mostram o ótimo
for(const g of ['fabrica','casa-cao','natal']){
  const h=R(`blocos/${g}.html`);
  ok(h.includes('VB.stars(cnt,o)'),`${g}: usa VB.stars`);
  ok(!/cnt<=o\+2/.test(h),`${g}: sem a regra antiga (+2)`);
}

// 3) a página da professora coincide com a regra
const pr=R('professora.html'); let bad=0,n=0;
for(const m of pr.matchAll(/⭐⭐⭐ com (\d+) ou menos; ⭐⭐ até (\d+)/g)){n++; const o=+m[1]; if(+m[2]!==o+Math.max(1,Math.ceil(o*0.25))) bad++;}
ok(n>0&&bad===0,`professora.html: ${n} limiares coerentes com a regra`);

// 4) service worker e versões
ok(/const V='vanbertos-v\d+'/.test(R('sw.js')),'sw.js: tem número de versão da cache');
for(const g of ['fabrica','casa-cao','natal']) ok(R(`blocos/${g}.html`).includes('vb-solucoes.js')&&R(`blocos/${g}.html`).includes('VB.compare'),`${g}: carrega as soluções e a comparação`);
ok(R('sw.js').includes('vb-solucoes.js'),'sw.js: guarda vb-solucoes.js offline');
console.log('\nPara validar as soluções no motor real dos jogos:  python3 tests/verify-missoes.py');
ok(R('blocos/casa-cao.html').includes('dog3dUpdate')&&R('blocos/casa-cao.html').includes('id="d3"'),'casa-cao: cão 3D e opção «Cão 3D» presentes');
ok(R('blocos/fabrica.html').includes('engParts')&&R('blocos/fabrica.html').includes('hoodK'),'fabrica: motor detalhado e capô presentes');
for(const g of ['fabrica','casa-cao','natal']){const h=R(`blocos/${g}.html`);ok(h.includes('vb-extras.js')&&h.includes('vb-jogo.css'),`${g}: carrega vb-extras.js e vb-jogo.css`)}
ok(R('sw.js').includes('vb-extras.js')&&R('sw.js').includes('vb-jogo.css'),'sw.js: guarda extras e CSS comum offline');
for(const g of ['fabrica','casa-cao','natal'])ok(R(`blocos/${g}.html`).includes('vb-atmos.js')&&R(`blocos/${g}.html`).includes('VBA.'),`${g}: usa a atmosfera 3D (vb-atmos.js)`);
ok(R('sw.js').includes('vb-atmos.js'),'sw.js: guarda vb-atmos.js offline');
for(const g of ['fabrica','casa-cao','natal'])ok(R(`blocos/${g}.html`).includes('VBA.post.begin(R)')&&R(`blocos/${g}.html`).includes('VBA.post.end(R)'),`${g}: pós-processamento de brilho ligado`);

// 5) missões: a solução de referência de cada missão (fábricas e cão) tem de resolver a missão e bater certo com o OPT
try{require('child_process').execFileSync(process.execPath,[path.join(__dirname,'verificar-missoes.js')],{stdio:'pipe'});ok(true,'missões: todas as soluções de referência passam (fábricas e cão)')}
catch(e){ok(false,'missões: '+String(e.stdout||e.message).split('\n').filter(l=>l.startsWith('✗')).join(' | '))}
for(const g of ['fabrica','casa-cao','natal']){const h=R(`blocos/${g}.html`);ok(h.includes('P.c[cy]')&&h.includes('data-cert')&&h.includes('P.l')&&h.includes('P.h'),`${g}: certificado do ciclo com botão permanente e histórico de evolução`)}

// 6) os scripts dentro dos HTML dos jogos têm de compilar (apanha erros de sintaxe e nomes repetidos, como «const H» duas vezes)
for(const g of ['fabrica','casa-cao','natal']){let good=true,msg='';for(const m of R(`blocos/${g}.html`).matchAll(/<script(?![^>]*src)[^>]*>([\s\S]*?)<\/script>/g)){try{new Function(m[1])}catch(e){good=false;msg=e.message}}ok(good,`${g}: o código do jogo compila sem erros${msg?' ('+msg+')':''}`)}
for(const g of ['fabrica','casa-cao','natal']){const h=R(`blocos/${g}.html`);ok(h.includes('id="rst"')&&h.includes('stopReq')&&h.includes('rstLabel'),`${g}: botão «Repor cena / Parar»`)}
for(const g of ['fabrica','casa-cao','natal'])ok(R(`blocos/${g}.html`).includes('id="era"'),`${g}: botão «Apagar missões feitas»`)
ok(R('blocos/vb-editor.js').includes("b.type==='vb_start'")&&R('blocos/vb-editor.js').includes("getElementById('go')"),'editor: clicar no bloco inicial executa o programa')

// 7) versões e cache offline (ver tools/atualizar-versoes.js)
try{require('child_process').execFileSync(process.execPath,[path.join(__dirname,'..','tools','atualizar-versoes.js'),'--check'],{stdio:'pipe'});ok(true,'versões: ?v= do index.html e versão da cache em dia')}
catch(e){ok(false,'versões desatualizadas — corre: node tools/atualizar-versoes.js')}
{ const sw=R('sw.js'); const shell=[...sw.match(/const SHELL=\[(.*?)\];/s)[1].matchAll(/'\.\/([^']*)'/g)].map(m=>m[1]);
  const refs=new Set(); const add=(f,base)=>{ if(!f||/^(https?:|data:|#|mailto:)/.test(f)) return; f=f.split('?')[0].split('#')[0]; if(!f) return; refs.add(path.posix.normalize(path.posix.join(base,f))); };
  for(const m of R('index.html').matchAll(/(?:src|href)="([^"]+)"/g)) add(m[1],'.');
  for(const g of ['fabrica','casa-cao','natal']) for(const m of R(`blocos/${g}.html`).matchAll(/<script[^>]*src="([^"]+)"/g)) add(m[1],'blocos');
  for(const m of R('head.js').matchAll(/['"](icons\/[^'"]+)['"]/g)) add(m[1],'.');
  const falta=[...refs].filter(f=>fs.existsSync(path.join(__dirname,'..',f))&&!shell.includes(f));
  ok(falta.length===0,'sw.js: todos os ficheiros usados pelo menu e pelos jogos estão na cache offline'+(falta.length?' (faltam: '+falta.join(', ')+')':''));
  ok(shell.includes('professora.html'),'sw.js: a página da professora funciona offline');
  const miss=shell.filter(f=>f&&!fs.existsSync(path.join(__dirname,'..',f)));
  ok(miss.length===0,'sw.js: não lista ficheiros inexistentes'+(miss.length?' ('+miss.join(', ')+')':''));
}

// 8) ajuda gradual nos universos do app.js (erro 2 dica · 3 primeiros passos · 5 solução)
{ const a=R('app.js');
  for(const f of ['helpFail','helpRunEnded','helpRender','helpSync','helpQuizEscalate','erHelpNudge']) ok(new RegExp('function '+f+'\\(').test(a),'ajuda gradual: função '+f);
  const keys=[...a.matchAll(/^\s+(help[A-Za-z]+):/gm)].map(m=>m[1]);
  const pt=keys.slice(0,keys.length/2), en=keys.slice(keys.length/2);
  ok(keys.length>0&&keys.length%2===0&&JSON.stringify(pt)===JSON.stringify(en),'ajuda gradual: textos em PT e EN iguais ('+pt.length+' chaves)');
  ok(/SOLUTION_SHOW_AFTER = 5/.test(a),'ajuda gradual: «Ver solução» só ao 5.º erro');
  ok(/n>=3\?'<button type="button" data-a="first">/.test(a)&&/n>=5\?'<button type="button" data-a="full">/.test(a)&&/helpErrors<2/.test(a),'ajuda gradual: degraus 2 / 3 / 5');
  ok(/helpSync\(\); currentSolutionPath=null/.test(a)&&!/levelAttempts=0; currentSolutionPath=null/.test(a),'ajuda gradual: repor o nível não apaga a contagem de erros');
  ok(R('styles.css').includes('.vb-ajuda')&&R('styles.css').includes('body.dark .vb-ajuda'),'ajuda gradual: estilos (claro e escuro)');
}
process.exit(fail?1:0);
