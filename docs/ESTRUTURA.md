# Hora do Código · guia para quem mantém o projeto

## Como o projeto está organizado

| Ficheiro | O que faz |
|---|---|
| `index.html`, `styles.css`, `head.js` | Menu principal e universos (Segurança na Internet, Ambiente, etc.) |
| `app.js` | Toda a lógica dos universos principais (≈6 700 linhas, ver «Porque é que o app.js não está dividido») |
| `professora.html` | Página da professora: soluções de referência e limiares de estrelas |
| `sw.js` | Cache offline. **Sempre que mudares um ficheiro, aumenta o número de versão (`vanbertos-vNN`).** |
| `blocos/fabrica.html`, `natal.html`, `casa-cao.html` | Os três jogos de **Missões de Robótica** (Fábrica de Carros, Fábrica do Pai Natal, Cão Robô) |
| `blocos/vb-jogo.css` | Estilos comuns aos três jogos (o que é só de um jogo fica no `<style>` desse jogo) |
| `blocos/vb-core.js` | `VB.stars` (regra das estrelas), `VB.build`, conversão para Python |
| `blocos/vb-editor.js` | Editor de blocos (Blockly) partilhado |
| `blocos/vb-gfx.js` | Texturas, sombras e ambiente 3D partilhados |
| `blocos/vb-solucoes.js` | Soluções de referência (`VB_SOL`), comparação no fim da missão (`VB.compare`) e cartão «Novo conceito» (`VB.intro`) |
| `blocos/vb-atmos.js` | Atmosfera 3D partilhada: feixes de luz, raios de sol, halos nas luzes, poeira no ar e sombras junto às paredes (desligam-se no «Modo leve») |
| `blocos/vb-extras.js` | Modo teclado, anúncios para leitores de ecrã e ligação do cartão de conceito |
| `blocos/vb-ux.js` | Experiência do aluno: barra de ação fixa (mensagem + ▶ Executar), «⚙️ Definições» recolhidas, primeira missão guiada (só 1.ª vez, chave `vb-coach-<jogo>`) e ecrã «A preparar…» (`#vb-load`) |
| `creditos.js` | Painel «ℹ️ Créditos» do menu principal |
| `sounds/` | Efeitos sonoros locais (`.wav`), gerados por código |
| `tests/` | Testes automáticos (ver abaixo) |
| `tools/atualizar-versoes.js` | Atualiza sozinho o `?v=` do `index.html` e a versão da cache em `sw.js` (corre-o antes de publicar) |

## Regra das estrelas (igual em todo o lado)

3★ até ao ótimo · 2★ até ótimo + 25 % (mínimo +1) · 1★ acima. Está em `VB.stars` (`vb-core.js`) e em `computeStars` (`app.js`); o teste garante que as duas dão sempre o mesmo resultado. As falhas e as pistas **não** tiram estrelas.

## Como acrescentar ou alterar uma missão de robótica

1. No jogo (`blocos/<jogo>.html`), edita a lista de missões do ciclo (`CY[...].lv`).
2. Atualiza o número ótimo de blocos na tabela `OPT` desse jogo.
3. Acrescenta a solução em Python em `blocos/vb-solucoes.js` (`VB_SOL`), **na mesma posição**.
4. Atualiza o texto e os limiares em `professora.html`.
5. Corre os testes (abaixo). Se o teste disser «N blocos mas OPT=M», um dos dois está errado.
6. Aumenta a versão em `sw.js`.

> Não acrescentes missões **no início** de um ciclo: o progresso dos alunos é guardado por posição (`ciclo-missão`) e ficaria trocado.

## Testes

```bash
node tests/run-tests.js          # rápido, só precisa de Node
python3 tests/verify-missoes.py  # corre a solução de cada missão no motor real (precisa de Playwright)
python3 tests/e2e-jogos.py       # cartões de conceito e jogar só com o teclado
python3 tests/e2e-ajuda.py       # ajuda gradual dos universos e das Escape Rooms
```

`pip install playwright && playwright install chromium` para os dois últimos.

## Porque é que o `app.js` não está dividido

O ficheiro inteiro está dentro de uma única função (`document.addEventListener("DOMContentLoaded", () => { ... })`) e as suas secções partilham centenas de variáveis locais. Cortá-lo em vários ficheiros faria cada pedaço deixar de ver as variáveis dos outros. A divisão a sério exige converter para módulos ES (`import`/`export`) e testar universo a universo; deve ser feita como um trabalho à parte, nunca por corte automático.
Para te orientares, as secções estão assinaladas com cabeçalhos `/* ===== NOME ===== */`: pesquisa por exemplo `BFS SOLVER`, `LEVEL COMPLETE`, `CERTIFICADO` ou `ESCAPE ROOMS MODULE`.

## Ajuda gradual nos universos do app.js

Mesma escada dos jogos de blocos: 1.º erro só a mensagem · 2.º «💡 Uma dica» · 3.º «🔍 Primeiros passos» (metade do caminho no tabuleiro) · 5.º «👀 Solução completa». Código em `app.js`, secção «AJUDA GRADUAL» (`helpFail`, `helpRunEnded`, `helpRender`). Os erros contam-se **por nível** e só voltam a zero quando se muda de nível. O quiz da porta (`helpQuizEscalate`) dá a dica do tema ao 2.º erro, tira 2 opções ao 3.º e mostra a certa ao 5.º. Nas Escape Rooms (`erHelpNudge`) o botão «Pista» pulsa ao 2.º erro; pista específica a partir do 3.º e resposta a partir do 5.º.

## Ajuda quando o aluno erra várias vezes (jogos de blocos)

`VB.help` (em `blocos/vb-solucoes.js`) é chamada pelos três jogos sempre que uma execução falha. Conta os erros por missão e vai oferecendo mais ajuda: 1.º erro só a mensagem; 2.º erro botão «💡 Uma ajuda» (dica adaptada ao tipo de erro: `seq`, `blocos`, `todos` ou `obstaculo`); 3.º erro «🔍 Ver os primeiros passos»; 5.º erro «👀 Ver a solução completa». O contador volta a zero quando a missão é cumprida. Ver a ajuda **não** tira estrelas.

## Brilho (bloom)

`VBA.post` (em `blocos/vb-atmos.js`) desenha a cena para um alvo com antialiasing, isola as zonas muito brilhantes, desfoca-as e soma-as por cima. Opção «✨ Brilho» na página; desliga-se sozinho no «Modo leve» e se o navegador só tiver WebGL1. Cada jogo ajusta `VBA.post.thr` (limiar) e `VBA.post.amount` (força): as fábricas (escuras) usam os valores por defeito, a casa (clara) usa limiar alto e força baixa para não «lavar» a imagem.

## Gráficos 3D (Fábrica de Carros e Pai Natal)

- O chão tem reflexo real (a cena é desenhada duas vezes). O «Modo leve» desliga-o e é ativado sozinho em computadores lentos.
- A câmara aproxima-se do carro/brinquedo durante a montagem (`camZoom`). Os braços e duendes da frente escondem-se nessa altura para não taparem.
- O cão 3D do «Cão Robô» tem uma opção «🐶 Cão 3D» para voltar à ilustração.

## Certificado e missões novas (fábricas e cão)
- O 🎓 Certificado do ciclo aparece ao concluir **todas** as missões do ciclo. A partir daí o botão «🎓 Certificado» fica sempre na lista de missões desse ciclo (`P.c[ciclo]`), mesmo que o aluno repita missões.
- As estrelas e a medalha do certificado seguem o **resultado mais recente** de cada missão (`P.l`), por isso podem subir ou descer. Cada vez que o certificado é aberto e o resultado mudou, regista-se uma linha em `P.h[ciclo]` e mostra-se por baixo do certificado («📈 A tua evolução», com ⬆️/⬇️). O PNG guardado leva o ciclo e a data no nome do ficheiro, para o aluno comparar os certificados.
- As estrelas mostradas em cada botão de missão continuam a ser o melhor resultado (`P.d`).
- Ao acrescentar missões: põe-nas no fim do ciclo, atualiza `OPT`, a solução em `vb-solucoes.js`, a `professora.html` e o total de estrelas em `vb-blocos.js`. Quem já tinha o certificado do ciclo não o perde.
- `node tests/verificar-missoes.js` verifica (sem navegador) que a solução de cada missão a resolve, cumpre o limite e bate certo com o `OPT`. Já corre dentro de `node tests/run-tests.js`.
- «🗑 Apagar missões feitas» apaga as estrelas (`P.d`, `P.l`) e o certificado (`P.c`) **do ciclo aberto**, depois de confirmar. A evolução (`P.h`) mantém-se, para o aluno continuar a ver se melhora quando repete o ciclo.
- «↩ Repor cena» / «⏹ Parar» repõem a cena sem apagar blocos e interrompem um programa a correr (`stopReq`).


## Caixas arredondadas
`VBG.rbox(w,h,d)` (em `vb-gfx.js`) devolve uma caixa com arestas arredondadas; o auxiliar `box()` dos três jogos usa-a. Não arredonda superfícies grandes (> 12) nem peças finas (< 0.05).

## v33: telemóvel, menu e celebração (`vb-ux.js` + `vb-jogo.css`)
- Em ecrãs ≤ 600 px: cena fixa no topo, definições na roda ⚙️, missões em linha deslizante, botões só com ícone, robô escondido.
- Dentro do menu (iframe) o cabeçalho do jogo esconde-se (`body.vb-embedded`); fora dele aparece «← Menu».
- Ao aparecer «Missão cumprida» em `#msg`: confetes, estrelas, mensagem do VanBerto e medalhas (chave `vb-medals`: 1.ª, 5, 10 e 20 missões).

## v34: estética
- Cada jogo tem a sua cor (`body.vb-g-<jogo>` com `--ac`, `--ac2`, `--dot` em `vb-jogo.css`).
- Cena maior (coluna 1.22fr), cartão escuro à volta e cartão da missão (`#vb-card`, em `vb-ux.js`): texto grande, estrelas ganhas e cadeia de emojis do objetivo a partir de `CY[...].lv[...].g` e `NAME`.
- Blocos: texto 14 px (já usavam o renderizador Zelos, arredondado, com cores por ação).
