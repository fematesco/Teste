// Desempenho: compara a release de referência (src/base/vida-v15.html) com o index.html atual
// no mesmo cenário (nova vida, parado na porta de casa, depois andando). Mede tempo de
// inicialização, quadros por segundo e memória JS. Rodar: node tests/perf.test.js
// Observação: o Chromium deste ambiente desenha por software (SwiftShader, sem GPU);
// os números servem para comparar versões entre si, não para prever um celular real.
const {chromium} = require('playwright')
const path = require('path')
const FILES = {'v15 (referência)': '../src/base/vida-v15.html', 'atual': '../index.html'}

async function measure(b, file) {
 const p = await b.newPage({viewport: {width: 1100, height: 650}})
 await p.addInitScript(() => Object.defineProperty(window, 'AI_LOCAL', {value: null, writable: false}))   // testes nunca usam a chave real
 const t0 = Date.now()
 await p.goto('file://' + path.resolve(__dirname, file), {timeout: 150000, waitUntil: 'domcontentloaded'})
 await p.waitForFunction(() => window.ready, null, {timeout: 150000})
 const boot = Date.now() - t0
 await p.evaluate(() => localStorage.clear())
 await p.evaluate(() => $('vidaBtn').click()); await p.waitForTimeout(4000)
 await p.evaluate(() => { DI.lines.length = 0; DI.line = null })
 const fps = () => p.evaluate(() => new Promise(res => { let n = 0, t0 = performance.now(), worst = 0, last = t0; const f = () => { let now = performance.now(); worst = Math.max(worst, now - last); last = now; n++; if (now - t0 < 5000) requestAnimationFrame(f); else res({fps: +(n / 5).toFixed(1), worstMs: Math.round(worst)}) }; requestAnimationFrame(f) }))
 const still = await fps()
 await p.evaluate(() => { keys.w = true })
 const walk = await fps()
 await p.evaluate(() => { keys.w = false })
 const mem = await p.evaluate(() => performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null)
 const calls = await p.evaluate(() => ren.info.render.calls)
 await p.close()
 return {bootMs: boot, parado: still, andando: walk, memoriaJS_MB: mem, drawCalls: calls}
}
;(async () => {
 const b = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']})
 const out = {}
 for (const [k, f] of Object.entries(FILES)) out[k] = await measure(b, f)
 console.log(JSON.stringify(out, null, 1))
 await b.close()
})()
