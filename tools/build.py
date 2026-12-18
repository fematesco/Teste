#!/usr/bin/env python3
"""Gera o index.html jogável a partir da base empacotada e dos módulos em src/.

Uso (na raiz do repositório):  python3 tools/build.py

- src/base/vida-v15.html é a release de referência (v15), idêntica ao index.html
  do commit 0032de7. Ela nunca é editada.
- Cada etapa nova vive em src/<área>/*.js e src/patches/*.py. Os patches fazem
  substituições exatas (R) que precisam casar uma única vez; os módulos JS são
  inseridos, na ordem de STEPS, antes de T.DefaultLoadingManager.onLoad=.
- O resultado é determinístico: o mesmo src/ gera sempre o mesmo index.html.
"""
import os, re, sys, hashlib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = os.path.join(ROOT, 'src', 'base', 'vida-v15.html')
ANCHOR = 'T.DefaultLoadingManager.onLoad='

# ordem de montagem: (tipo, caminho relativo a src/)
STEPS = [
    ('patch', 'patches/p0.py'),
    ('js', 'events/bus.js'),
    ('js', 'engine/clock.js'),
    ('js', 'economy/ledger.js'),
    ('js', 'save/save.js'),
    ('js', 'events/hooks.js'),
    ('js', 'ui/sprites.js'),
    ('js', 'ui/sistema.js'),
    # P1 · Ilha viva
    ('patch', 'patches/p1.py'),
    ('js', 'careers/skills.js'),
    ('js', 'population/npc.js'),
    ('js', 'events/engine.js'),
    ('js', 'events/catalog.js'),
    ('js', 'ui/agenda.js'),
    # Viagem real: ônibus e táxi
    ('patch', 'patches/ride.py'),
    ('js', 'transit/ride.js'),
    ('js', 'transit/transito.js'),
    # Ilha Viva AI (ai/gemini.js só entra na versão com IA)
    ('patch', 'patches/ai.py'),
    ('js', 'ai/config.js'),
    ('js', 'ai/service.js'),
    ('js-ia', 'ai/gemini.js'),
    ('js', 'ai/eventlog.js'),
    ('js', 'ai/memory.js'),
    ('js', 'ai/conversa.js'),
    ('js', 'ai/dialog.js'),
    ('js', 'ai/chat.js'),
    ('js', 'ai/director.js'),
    ('js', 'ai/autonomy.js'),
    ('js', 'ai/jornal.js'),
    ('js', 'ai/interview.js'),
    ('js', 'ai/apps.js'),
    ('js', 'ai/settings.js'),
    # v19 · correções do jogador, conversa em árvore, trânsito inteligente, empresas
    ('patch', 'patches/v19.py'),
    ('js', 'fix/compra.js'),
    ('js', 'fix/rolagem.js'),
    ('js', 'economy/empresas.js'),
    # P2 (v20): entregador com rota, negócios, fluxo de caixa
    ('js', 'careers/entregas.js'),
    ('js', 'economy/negocios.js'),
    # P3 (v21): clima, calendário da Ilha, bairros, família, casa viva, animais, novos trabalhos
    ('js', 'world/clima.js'),
    ('js', 'world/calendario.js'),
    ('js', 'world/bairros.js'),
    ('patch', 'patches/p3.py'),
    ('js', 'life/familia.js'),
    ('js', 'careers/oficio.js'),
    ('js', 'life/casa.js'),
    ('js', 'life/pets.js'),
    ('js', 'life/pesca.js'),
]
# duas saídas: index.html (com IA, versão principal) e vida-na-ilha-sem-ia.html (referência
# sem API para compartilhar: mesmo jogo, tudo no modo local, sem código do provedor)
BUILDS = [('index.html', 'ia'), ('vida-na-ilha-sem-ia.html', 'local')]

SRC = open(BASE, encoding='utf-8').read()
s = SRC


def R(a, b):
    """Substitui a por b; a precisa aparecer exatamente uma vez."""
    global s
    n = s.count(a)
    if n != 1:
        raise SystemExit('patch não casa (%d ocorrências): %r' % (n, a[:90]))
    s = s.replace(a, b)


def R_after(anchor, a, b):
    """Como R, mas só procura depois da primeira ocorrência de anchor (que precisa ser única)."""
    global s
    if s.count(anchor) != 1:
        raise SystemExit('âncora não casa: %r' % anchor[:90])
    i = s.index(anchor)
    j = s.find(a, i)
    if j < 0:
        raise SystemExit('patch não casa depois da âncora: %r' % a[:90])
    s = s[:j] + b + s[j + len(a):]


def insert_js(path, code):
    global s
    tag = '\n// ===== módulo: %s =====\n' % path
    R(ANCHOR, tag + code.rstrip() + '\n' + ANCHOR)


def build(out, flavor):
    global s
    s = SRC
    for kind, rel in STEPS:
        if kind == 'js-ia' and flavor != 'ia':
            continue
        p = os.path.join(ROOT, 'src', rel)
        code = open(p, encoding='utf-8').read()
        if kind == 'patch':
            exec(compile(code, p, 'exec'), {'R': R, 'R_after': R_after, '__file__': p})
        else:
            if rel == 'ai/config.js':
                code = "var AI_BUILD_FLAG = '%s'\n" % flavor + code
            insert_js(rel, code)
    if flavor == 'ia':
        # teste privado: ai.config.local.js (ignorado pelo Git) ao lado do index.html, se existir
        R("<script>console.warn(", "<script src=\"ai.config.local.js\" onerror=\"this.remove()\"></script><script>console.warn(")
    else:
        R("<title>", "<title>[sem IA] ")
    # nenhuma chave pode ir para um build
    for bad in ('AIza', 'x-goog-api-key\":', 'GEMINI_API_KEY='):
        if bad in s and bad == 'AIza':
            raise SystemExit('build contém algo parecido com chave de API: ' + out)
    # a chave real do arquivo local (qualquer formato) também não pode aparecer; nunca é impressa
    local = os.path.join(ROOT, 'ai.config.local.js')
    if os.path.exists(local):
        m = re.search(r'apiKey\s*:\s*["\']([^"\']{12,})["\']', open(local, encoding='utf-8').read())
        if m and m.group(1) in s:
            raise SystemExit('build contém a chave do ai.config.local.js: ' + out)
    open(os.path.join(ROOT, out), 'w', encoding='utf-8').write(s)
    print(out, len(s), 'bytes · sha1', hashlib.sha1(s.encode()).hexdigest()[:12])


for out, flavor in BUILDS:
    build(out, flavor)
