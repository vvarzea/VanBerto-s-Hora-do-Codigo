#!/usr/bin/env node
// Atualiza sozinho os números de versão, para nunca ficarem esquecidos:
//  1) ?v=… em index.html passa a ser um resumo (hash) do conteúdo do ficheiro → o navegador só volta a descarregar se o ficheiro mudou;
//  2) vanbertos-vNN em sw.js sobe 1 sempre que muda algum ficheiro da cache offline (lista SHELL).
// Uso:  node tools/atualizar-versoes.js           (atualiza)
//       node tools/atualizar-versoes.js --check    (só verifica; código 1 se estiver desatualizado — corre dentro de tests/run-tests.js)
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const ROOT=path.join(__dirname,'..'), R=p=>path.join(ROOT,p);
const check=process.argv.includes('--check');
const h=b=>crypto.createHash('sha1').update(b).digest('hex');
let changed=[];

// 1) ?v= no index.html
let idx=fs.readFileSync(R('index.html'),'utf8');
idx=idx.replace(/((?:src|href)=")([^"?]+)\?v=[^"]*(")/g,(m,a,f,c)=>{
  if(!fs.existsSync(R(f))) return m;
  const v=h(fs.readFileSync(R(f))).slice(0,8);
  const novo=`${a}${f}?v=${v}${c}`; if(novo!==m) changed.push('index.html → '+f); return novo;
});

if(!check) fs.writeFileSync(R('index.html'),idx);   // o index.html também está na cache: grava antes de calcular o resumo

// 2) versão da cache em sw.js
let sw=fs.readFileSync(R('sw.js'),'utf8');
const shell=[...sw.match(/const SHELL=\[(.*?)\];/s)[1].matchAll(/'\.\/([^']*)'/g)].map(m=>m[1]).filter(f=>f&&fs.existsSync(R(f))&&fs.statSync(R(f)).isFile());
const total=h(shell.sort().map(f=>f+':'+h(fs.readFileSync(R(f)))).join('\n')).slice(0,12);
const antigo=(sw.match(/\/\/ conteudo:([0-9a-f]+)/)||[])[1];
if(antigo!==total){
  changed.push('sw.js (ficheiros da cache mudaram)');
  sw=sw.replace(/const V='vanbertos-v(\d+)';/,(m,n)=>`const V='vanbertos-v${+n+1}';`);
  sw=/\/\/ conteudo:/.test(sw)?sw.replace(/\/\/ conteudo:[0-9a-f]+/,'// conteudo:'+total):sw.replace(/^/,'// conteudo:'+total+'\n');
}
if(check){ if(changed.length){ console.error('✗ versões desatualizadas ('+changed.join(', ')+') — corre: node tools/atualizar-versoes.js'); process.exit(1);} console.log('✓ versões em dia'); process.exit(0); }
fs.writeFileSync(R('sw.js'),sw);
console.log(changed.length?'Atualizado: '+changed.join('; '):'Nada a atualizar.'); console.log((sw.match(/const V='[^']+'/)||[''])[0]);
