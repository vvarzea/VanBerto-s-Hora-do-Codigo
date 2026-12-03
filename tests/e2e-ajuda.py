#!/usr/bin/env python3
"""Ajuda gradual dos universos do app.js: 1.º erro só mensagem · 2.º dica · 3.º primeiros passos · 5.º solução completa;
Escape Rooms: aviso ao 2.º erro e pistas 2 / 3 / 5; botões de exportar no perfil.
Uso:  python3 tests/e2e-ajuda.py   (código 1 se algo falhar; precisa de Playwright)"""
import pathlib,sys
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parent.parent
bad=0
def ok(c,m):
    global bad; print('✓' if c else '✗',m); bad+=0 if c else 1
ST="()=>{const a=document.getElementById('vb-ajuda');return a?[...a.querySelectorAll('button')].map(b=>b.dataset.a):[]}"
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    ctx=b.new_context(accept_downloads=True,viewport={'width':1200,'height':900}); pg=ctx.new_page(); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto((ROOT/'index.html').as_uri(),wait_until='domcontentloaded'); pg.wait_for_timeout(1500)
    pg.fill('#vb-name-input','Teste'); pg.click('#vb-name-go'); pg.wait_for_timeout(400)
    pg.click('.universe-card.u-ciberseg'); pg.wait_for_timeout(500); pg.click('#btn-cycle-2c'); pg.wait_for_timeout(600)
    pg.click('#theme-grid-2c .theme-card >> nth=0'); pg.wait_for_timeout(1200)
    exp={1:[],2:['tip'],3:['tip','first'],4:['tip','first'],5:['tip','first','full']}
    for i in range(1,6):
        pg.click('#btn-cmd-move'); pg.click('#btn-run-queue'); pg.wait_for_timeout(2600)
        ok(pg.evaluate(ST)==exp[i],f'2.º ciclo: após {i} execução(ões) falhada(s) → botões {exp[i]}')
        if i==3:
            pg.click('#btn-reset-level'); pg.wait_for_timeout(700); pg.click('#vb-ajuda [data-a=first]'); pg.wait_for_timeout(300)
            ok(0<pg.evaluate("document.querySelectorAll('.solution-path-cell').length")<23,'primeiros passos: mostra só parte do caminho')
            pg.click('#btn-reset-level'); pg.wait_for_timeout(700); continue
        if i<5: pg.click('#btn-reset-level'); pg.wait_for_timeout(700)
    ok(pg.evaluate(ST)==exp[5],'repor o nível não apaga a contagem de erros')
    pg.click('#btn-main-menu'); pg.wait_for_timeout(300)
    pg.evaluate("vbER.open()"); pg.wait_for_timeout(500); pg.evaluate("vbER.game('ims')"); pg.wait_for_timeout(1200)
    for i in range(1,4): pg.click('#tf_check'); pg.wait_for_timeout(400)
    ok('3 vezes' in pg.inner_text('.er-help-nudge'),'Escape Rooms: aviso proativo ao 3.º erro')
    ok(pg.evaluate("!!document.querySelector('.er-hint-btn')"),'Escape Rooms: o botão «Ver pista» do puzzle não desaparece')
    pg.click('#er-btn-hint'); pg.wait_for_timeout(200)
    ok('Pista 1' in pg.inner_text('#er-hint-area'),'Escape Rooms: o botão «Pista» começa pela pista geral')
    ok(not errs,f'sem erros JS {errs[:1]}'); b.close()
sys.exit(1 if bad else 0)
