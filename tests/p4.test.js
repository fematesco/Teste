// P3+ e P4 · filhos pela cidade, visita ao vivo dentro de casa, cinco espécies de animais com
// modelos próprios, carro do cliente do mecânico na rua, salário pelo índice do bairro;
// perfis gráficos, acessibilidade (texto, contraste, leitor de tela, legendas, teclas),
// som ambiente, PWA (manifest, service worker, offline) e build sem chave.
// Rodar: node tests/p4.test.js [arquivo.html]
const {chromium} = require('playwright')
const path = require('path')
const fs = require('fs')
const http = require('http')
const ROOT = path.resolve(__dirname, '..')
const FILE = path.resolve(process.argv[2] || path.resolve(ROOT, 'index.html'))
const OUT = path.resolve(__dirname, 'out'); fs.mkdirSync(OUT, {recursive: true})
let fails = 0
const ok = (c, msg, extra) => { console.log((c ? 'ok   ' : 'FALHA') + ' ' + msg + (extra !== undefined ? ' · ' + JSON.stringify(extra).slice(0, 420) : '')); if (!c) fails++ }
async function boot(p, url, cont) {
 await p.goto(url || 'file://' + FILE, {timeout: 120000, waitUntil: 'domcontentloaded'})
 await p.waitForFunction(() => window.ready, null, {timeout: 150000})
 if (cont) await p.evaluate(() => $('contBtn').click())
 else await p.evaluate(() => { localStorage.clear(); $('vidaBtn').click() })
 await p.waitForTimeout(2500)
 await p.evaluate(() => { window._save = window._save || gameSave; gameSave = () => {}; DI.lines.length = 0; DI.line = null })
}
const waitFor = async (p, fn, arg, ms) => { try { await p.waitForFunction(fn, arg, {timeout: ms || 60000, polling: 250}); return true } catch (e) { return false } }
const ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required']

;(async () => {
 // ---------- 0) arquivos do build ----------
 const html = fs.readFileSync(FILE, 'utf8')
 let chave = null
 try { let m = /apiKey\s*:\s*["']([^"']{12,})["']/.exec(fs.readFileSync(path.join(ROOT, 'ai.config.local.js'), 'utf8')); chave = m && m[1] } catch (e) {}
 ok(!html.includes('AIza') && !(chave && html.includes(chave)), 'build sem chave de API (nem AIza, nem a chave local)')
 let man = null; try { man = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.webmanifest'), 'utf8')) } catch (e) {}
 const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8')
 ok(man && man.icons.length === 2 && man.icons.every(i => fs.existsSync(path.join(ROOT, i.src))) && /vida-na-ilha-[0-9a-f]{10}'/.test(sw) && !/__VERSAO__/.test(sw) && /ai\\\.config\\\.local/.test(sw),
  'PWA: manifest válido com ícones, service worker com versão do cache e sem guardar a chave local', man && {nome: man.short_name, icons: man.icons.map(i => i.sizes)})

 const b = await chromium.launch({args: ARGS})
 const ctx = await b.newContext({viewport: {width: 1100, height: 650}})
 const p = await ctx.newPage()
 await p.addInitScript(() => Object.defineProperty(window, 'AI_LOCAL', {value: null, writable: false}))
 const errs = []
 p.on('pageerror', e => { errs.push(e.message); if (process.env.STK) console.log(e.stack) })
 await boot(p)

 // ---------- 1) filhos andam pela cidade ----------
 let r = await p.evaluate(() => {
  while (CLK.day % 7 >= 5) advanceTime(1440, 'teste')
  VIDA.kids.push({name: 'Lia', fem: true, born: CLK.day - 8 * FAM.dpa}, {name: 'Caio', fem: false, born: CLK.day - 15 * FAM.dpa})
  let M = famMembros().find(q => q.n === 'Lia'), A = famMembros().find(q => q.n === 'Caio')
  let pl = fcPlano(M, CLK.day), ida = pl.find(s => s.tipo === 'ida')
  CLK.min = Math.round((ida.a + ida.b) / 2)
  let a = fcAgora(M), [hx, hz] = homeDoor()
  vidaFoot(a.X + 2, a.Z + 2)
  return {tipos: pl.map(s => s.tipo), ida: [clockTxt(ida.a), clockTxt(ida.b), Math.round(ida.R.len)], longe: Math.round(Math.hypot(a.X - hx, a.Z - hz)), onde: famOnde(M), escolaAdol: (e => e && POP.schools.find(q => q.p === e.p).ty)(fcEscola(A)), escolaCrianca: (e => e && POP.schools.find(q => q.p === e.p).ty)(fcEscola(M))}
 })
 ok(r.tipos.join() === 'ida,la,volta' && r.ida[2] > 20 && r.longe > 5 && /escola/.test(r.onde), 'filha de 8 anos: plano do dia ida → escola → volta, a caminho da escola pela rua', r)
 ok((r.escolaAdol === 1 || r.escolaAdol === 2) && (r.escolaCrianca === 0 || r.escolaCrianca === 2), 'criança vai à escola municipal e adolescente ao colégio (ou escola particular)', {crianca: r.escolaCrianca, adol: r.escolaAdol})
 await p.waitForTimeout(1500)
 r = await p.evaluate(() => { let F = [...FC_FIG.values()].find(F => F.m.visible); return F && {vis: F.m.visible, d: Math.round(Math.hypot(F.m.position.x - x, -F.m.position.z - t))} })
 ok(r && r.vis && r.d < 8, 'a figura da criança aparece na rua, ao lado do jogador', r)
 await p.screenshot({path: path.join(OUT, 'p4-filha-na-rua.png')})

 // ---------- 2) carro do cliente do mecânico ----------
 r = await p.evaluate(() => { CLK.min = 10 * 60; manStart('mec', 'bico'); return MEC3D && {kind: fleet[MEC3D.o.kind].name, car: MAN.cur.car, noFluxo: flow.includes(MEC3D.o), keep: !!MEC3D.o.keep, d: Math.round(Math.hypot(MEC3D.o.x - x, MEC3D.o.z - t))} })
 ok(r && r.noFluxo && r.keep && r.d < 25, 'mecânico: o carro do cliente fica estacionado na rua, perto', r)
 await p.evaluate(() => { $('manP').hidden = true }); await p.waitForTimeout(600)
 await p.screenshot({path: path.join(OUT, 'p4-carro-do-cliente.png')})
 await p.evaluate(() => { mecFim(true, MAN.cur.f) }); await p.waitForTimeout(3500)
 r = await p.evaluate(() => MEC3D ? {sai: !!MEC3D.sai, andou: Math.round(Math.hypot(MEC3D.o.x - MEC3D.X, MEC3D.o.z - MEC3D.Z))} : {saiu: true})
 ok(r.saiu || (r.sai && r.andou > 3), 'depois do conserto o cliente vai embora dirigindo', r)
 await p.evaluate(() => { [...document.querySelectorAll('#manP button')].find(b => /Continuar/.test(b.textContent))?.click() })
 await waitFor(p, () => !MEC3D, null, 15000)
 await p.evaluate(() => { if (MAN) manEncerrar(false) })
 ok(await p.evaluate(() => !MEC3D), 'o carro some da rua depois que sai')

 // ---------- 3) salário pelo índice do bairro ----------
 r = await p.evaluate(() => {
  VIDA.vg = null; let v = vidaVagas().find(q => q.bai); if (!v) return null
  let s0 = v.sal; BAI.v[v.bai] = (BAI.v[v.bai] || 1) * 1.04; VIDA.vg = null
  let v2 = vidaVagas().find(q => q.id === v.id)
  VIDA.job = vidaMakeJob(v.e, v.ti, v.shift); VIDA.job.sal = 2000
  let old = {}; old[v.bai] = baiIdx(v.bai) / 1.04; baiVirouMes(0, 1, old); let sobe = VIDA.job.sal
  let old2 = {}; old2[v.bai] = baiIdx(v.bai) * 1.1; baiVirouMes(1, 2, old2)
  return {bai: v.bai, s0, s1: v2 && v2.sal, sobe, desce: VIDA.job.sal}
 })
 ok(r && r.s1 > r.s0 && r.sobe > 2000 && r.desce === r.sobe, 'salário segue o índice do bairro: vaga paga mais, reajuste no mês só para cima', r)

 // ---------- 4) cinco espécies com modelos próprios ----------
 r = await p.evaluate(() => {
  for (let esp of ['cao', 'gato', 'coelho', 'calopsita', 'tartaruga']) petAdotar({esp, nome: 'T' + esp, raca: esp === 'cao' ? 'salsicha' : null, porte: esp === 'cao' ? 'pequeno' : 'pequeno', seed: 7, idade: 2}, 0)
  let m = PET.list.map(q => { let g = petMesh(q); let n = 0; g.traverse(o => { if (o.isMesh) n++ }); return [q.esp, n] })
  return {lista: PET.list.map(q => petNome(q)), malhas: m}
 })
 ok(r.lista.length >= 5 && new Set(r.malhas.map(m => m[1])).size >= 4 && r.malhas.every(m => m[1] >= 6), 'cão (com raça), gato, coelho, calopsita e tartaruga, cada um com modelo diferente', r)

 // ---------- 5) visita aparece dentro da casa ----------
 await p.evaluate(() => { let [hx, hz] = homeDoor(); vidaFoot(hx, hz); casaOpen() })
 await p.waitForTimeout(1500)
 r = await p.evaluate(() => { let rr = 12; VIDA.rel[rr] = VIDA.rel[rr] || {a: 40, st: 1}; let [hx, hz] = homeDoor(); agAdd({kind: 'visita', r: rr, label: 'Visita de ' + popName(rr).first, lugar: 'a sua casa', X: hx, Z: hz, at: absNow() + 2, dur: 120}); return popName(rr).first })
 let veio = await waitFor(p, () => VISITA && VISITA.m && VISITA.m.parent, null, 20000)
 r = await p.evaluate(() => ({vis: !!VISITA, naCena: !!(VISITA && VISITA.m && VISITA.m.parent === CASA.scene), anda: CASA.fam.some(f => f.m === VISITA.m)}))
 ok(veio && r.naCena && r.anda, 'na hora marcada a visita aparece dentro da casa 3D e anda pelos cômodos', r)
 await p.screenshot({path: path.join(OUT, 'p4-visita-em-casa.png')})
 r = await p.evaluate(() => { visitaMenu(); return [...document.querySelectorAll('#vAskO button')].map(b => b.textContent) })
 ok(r.some(t => /Conversar/.test(t)) && r.some(t => /TV/.test(t)) && r.some(t => /Encerrar|tchau/i.test(t)), 'tocar na visita abre conversar / servir / TV / encerrar', r)
 await p.evaluate(() => { vidaAskClose(); visitaTira && visitaTira(); casaClose() })

 // ---------- 6) perfis gráficos ----------
 r = await p.evaluate(() => { let o = {}; for (let m of ['economico', 'equilibrado', 'alto']) { gfxEscolhe(m); o[m] = {carros: GFX_CARS, sombra: sun.castShadow, far: cam.far, pr: GFX_PR} } gfxEscolhe('auto'); return {o, auto: GFX.auto} })
 ok(r.o.economico.carros < r.o.equilibrado.carros && r.o.equilibrado.carros < r.o.alto.carros && !r.o.economico.sombra && r.o.alto.sombra && r.o.economico.far < r.o.alto.far, 'perfis gráficos mudam carros, sombras, distância de visão e resolução', r)
 ok(r.auto === 'economico', 'detecção automática: GPU por software → Econômico', r.auto)
 r = await p.evaluate(() => {
  let lento = () => { GFX_VIGIA.acc = GFX_VIGIA.n = GFX_VIGIA.ruim = 0; for (let i = 0; i < 40; i++) gfxVigia(.5) }   // 2 quadros/s por 20 s
  gfxEscolhe('alto'); lento(); let manual = gfxAtual()
  gfxEscolhe('auto'); GFX.auto = 'equilibrado'; gfxAplica(); lento(); let auto = gfxAtual()
  gfxEscolhe('auto'); return {manual, auto}
 })
 ok(r.manual === 'alto' && r.auto === 'economico', 'vigia de fps: no automático desce um nível quando fica lento; escolha manual é respeitada', r)

 // ---------- 7) acessibilidade ----------
 r = await p.evaluate(() => { A11Y.txt = 1.3; A11Y.contraste = true; A11Y.calma = true; A11Y.legendas = true; A11Y.avisos = true; a11yAplica(); a11ySalva(); toast('Aviso de teste do leitor'); sfx('coin'); return document.body.className })
 await p.waitForTimeout(1500)
 let live = await p.evaluate(() => ({live: $('a11yLive').textContent, leg: $('a11yLeg').textContent, chuva: window.GFX_CHUVA}))
 ok(/a11y-t130/.test(r) && /a11y-alto/.test(r) && /a11y-calma/.test(r), 'texto 130%, alto contraste e menos movimento ligam as classes', r)
 ok(/Aviso de teste/.test(live.live), 'avisos vão para a região aria-live do leitor de tela', live.live)
 ok(/moedas/.test(live.leg), 'legenda de som aparece', live.leg)
 r = await p.evaluate(() => { vidaAsk('Teste', 'Escolha', [{t: 'Primeira', fn: () => { window._esc = 1 }}, {t: 'Segunda', fn: () => { window._esc = 2 }}]); return 1 })
 await p.waitForTimeout(400)
 let foco = await p.evaluate(() => document.activeElement && document.activeElement.textContent)
 await p.keyboard.press('2'); await p.waitForTimeout(300)
 ok(await p.evaluate(() => window._esc === 2) && /Primeira/.test(foco || ''), 'perguntas: foco na primeira opção e tecla 2 escolhe a segunda', {foco})
 r = await p.evaluate(() => { A11Y.teclas = {j: 'v'}; a11ySalva(); return $('vPhone').hidden })
 await p.keyboard.press('j'); await p.waitForTimeout(500)
 ok(r === true && await p.evaluate(() => !$('vPhone').hidden), 'tecla remapeada (J → celular) abre o celular', r)
 await p.evaluate(() => { vTab = 'jogo'; vidaTabs() }); await p.waitForTimeout(300)
 r = await p.evaluate(() => ['Gráficos', 'Acessibilidade', 'Som ambiente', 'Instalar e offline'].filter(k => $('vBody').textContent.includes(k)))
 ok(r.length === 4, 'aba Jogo com Gráficos, Acessibilidade, Som ambiente e Instalar', r)
 await p.screenshot({path: path.join(OUT, 'p4-aba-jogo.png')})
 await p.evaluate(() => vidaPhone(false))

 // ---------- 8) som ambiente ----------
 await p.mouse.click(550, 320); await p.evaluate(() => { try { startAudio() } catch (e) {} })
 await waitFor(p, () => typeof ac !== 'undefined' && ac && ac.state === 'running' && AMB.ok, null, 8000)
 r = await p.evaluate(() => {
  let agua = [], seco = []
  for (let i = 0; i < 400 && (agua.length < 3 || seco.length < 3); i++) {
   let X = -1500 + (i * 977) % 3000, Z = -1500 + (i * 613) % 3000
   if (base(X, Z) < -1.5) continue
   let v = ambPertoAgua(X, Z); if (v > .6) agua.push(v); else if (v === 0) seco.push(v)
  }
  return {ok: AMB.ok, agua: agua.length, seco: seco.length, cid: +(AMB.cid || 0).toFixed(2)}
 })
 ok(r.ok && r.agua >= 3 && r.seco >= 3, 'som ambiente ligado; mar perto da orla e silêncio do mar no interior', r)

 // ---------- 9) configurações ficam salvas ----------
 await boot(p, null, true)
 r = await p.evaluate(() => ({txt: A11Y.txt, cls: document.body.className, tecla: A11Y.teclas.j, gfx: GFX.modo}))
 ok(r.txt === 1.3 && /a11y-alto/.test(r.cls) && r.tecla === 'v', 'acessibilidade e teclas continuam depois de recarregar', r)
 await p.evaluate(() => { localStorage.removeItem('vidaA11y'); localStorage.removeItem('vidaGfx') })
 await ctx.close()

 // ---------- 10) PWA servido por http: instala e abre offline ----------
 const dir = path.join(OUT, 'pwa'); fs.rmSync(dir, {recursive: true, force: true}); fs.mkdirSync(path.join(dir, 'icons'), {recursive: true})
 const nome = path.basename(FILE)
 fs.copyFileSync(FILE, path.join(dir, nome))
 for (const f of ['manifest.webmanifest', 'sw.js', 'icons/icone-192.png', 'icons/icone-512.png']) fs.copyFileSync(path.join(ROOT, f), path.join(dir, f))
 if (nome !== 'index.html') fs.copyFileSync(FILE, path.join(dir, 'index.html'))
 const tipos = {'.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.webmanifest': 'application/manifest+json'}
 const srv = http.createServer((q, s) => { let f = path.join(dir, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!f.startsWith(dir) || !fs.existsSync(f)) { s.writeHead(404); return s.end() } s.writeHead(200, {'content-type': tipos[path.extname(f)] || 'application/octet-stream'}); s.end(q.method === 'HEAD' ? undefined : fs.readFileSync(f)) })
 await new Promise(res => srv.listen(0, res))
 const url = 'http://localhost:' + srv.address().port + '/' + nome
 const ctx2 = await b.newContext({viewport: {width: 1000, height: 620}})
 const p2 = await ctx2.newPage()
 await p2.addInitScript(() => Object.defineProperty(window, 'AI_LOCAL', {value: null, writable: false}))
 p2.on('pageerror', e => errs.push('pwa: ' + e.message))
 await p2.goto(url, {timeout: 120000, waitUntil: 'domcontentloaded'}); await p2.waitForFunction(() => window.ready, null, {timeout: 150000})
 await waitFor(p2, () => PWA.ok, null, 30000)
 await p2.evaluate(() => navigator.serviceWorker.ready); await p2.waitForTimeout(2500)
 r = await p2.evaluate(async () => { let ks = await caches.keys(); let c = await caches.open(ks[0]); return {ok: PWA.ok, estado: PWA.estado, cache: (await c.keys()).map(q => new URL(q.url).pathname)} })
 ok(r.ok && r.cache.includes('/' + nome) && r.cache.includes('/manifest.webmanifest'), 'PWA: service worker registrado e jogo guardado no cache', r)
 await ctx2.setOffline(true)
 let offline = true
 try { await p2.reload({timeout: 120000, waitUntil: 'domcontentloaded'}); await p2.waitForFunction(() => window.ready, null, {timeout: 150000}) } catch (e) { offline = false }
 ok(offline, 'PWA: o jogo abre sem internet')
 await ctx2.close(); srv.close()

 ok(errs.length === 0, 'sem erros na página', errs.slice(0, 3))
 await b.close()
 console.log(fails ? '\n' + fails + ' FALHA(S)' : '\nTUDO OK')
 process.exit(fails ? 1 : 0)
})()
