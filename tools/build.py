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
# v23: a base passou a ser a versão evoluída em outra IA (v22 + visual, trânsito, teclado), já com
# os patches de src/patches aplicados. A release v15 continua em src/base/vida-v15.html para referência;
# para montar a partir dela, troque BASE e ponha PATCHES_NA_BASE = False.
BASE = os.path.join(ROOT, 'src', 'base', 'vida-v23.html')
PATCHES_NA_BASE = True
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
    # P3+ (v22): filhos pela cidade e visitas dentro de casa
    ('js', 'life/familia-cidade.js'),
    # P4 (v22): polimento — perfis gráficos, acessibilidade, som ambiente
    ('patch', 'patches/p4.py'),
    ('js', 'ui/graficos.js'),
    ('js', 'ui/acessibilidade.js'),
    ('js', 'audio/ambiente.js'),
    ('js', 'pwa/pwa.js'),
    # v23: teclado e interface (vindos da evolução feita em outra IA)
    ('js', 'ui/teclado.js'),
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
        if kind == 'patch' and PATCHES_NA_BASE:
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


SHAS = []
for out, flavor in BUILDS:
    build(out, flavor)
    SHAS.append(hashlib.sha1(open(os.path.join(ROOT, out), 'rb').read()).hexdigest()[:10])

# PWA: manifest e service worker ao lado do index.html (versão do cache = hash dos builds)
VERSAO = hashlib.sha1(''.join(SHAS).encode()).hexdigest()[:10]
open(os.path.join(ROOT, 'manifest.webmanifest'), 'w', encoding='utf-8').write(open(os.path.join(ROOT, 'src', 'pwa', 'manifest.webmanifest'), encoding='utf-8').read())
open(os.path.join(ROOT, 'sw.js'), 'w', encoding='utf-8').write(open(os.path.join(ROOT, 'src', 'pwa', 'sw.js'), encoding='utf-8').read().replace('__VERSAO__', VERSAO))
print('manifest.webmanifest + sw.js · cache', VERSAO)


def pacote():
    """dist/vida-na-ilha/ + dist/vida-na-ilha.zip: tudo para hospedar em qualquer servidor estático."""
    import shutil, zipfile
    D = os.path.join(ROOT, 'dist', 'vida-na-ilha')
    shutil.rmtree(os.path.join(ROOT, 'dist'), ignore_errors=True)
    os.makedirs(os.path.join(D, 'icons'))
    for f in ('index.html', 'vida-na-ilha-sem-ia.html', 'manifest.webmanifest', 'sw.js', 'icons/icone-192.png', 'icons/icone-512.png'):
        shutil.copy(os.path.join(ROOT, f), os.path.join(D, f))
    shutil.copytree(os.path.join(ROOT, 'assets'), os.path.join(D, 'assets'))
    for f in ('docs/MANUAL.md',):
        if os.path.exists(os.path.join(ROOT, f)):
            shutil.copy(os.path.join(ROOT, f), os.path.join(D, os.path.basename(f)))
    open(os.path.join(D, 'LEIAME.txt'), 'w', encoding='utf-8').write(LEIAME % VERSAO)
    # nenhuma chave no pacote: nem AIza, nem a chave do arquivo local, nem o próprio arquivo local
    chave = None
    local = os.path.join(ROOT, 'ai.config.local.js')
    if os.path.exists(local):
        m = re.search(r'apiKey\s*:\s*["\']([^"\']{12,})["\']', open(local, encoding='utf-8').read())
        chave = m and m.group(1)
    for raiz, _, arqs in os.walk(D):
        for a in arqs:
            if a.endswith('.local.js'):
                raise SystemExit('pacote contém arquivo local: ' + a)
            b = open(os.path.join(raiz, a), 'rb').read()
            if b'AIza' in b or (chave and chave.encode() in b):
                raise SystemExit('pacote contém chave de API: ' + a)
    z = os.path.join(ROOT, 'dist', 'vida-na-ilha.zip')
    with zipfile.ZipFile(z, 'w', zipfile.ZIP_DEFLATED) as zf:
        for raiz, _, arqs in os.walk(D):
            for a in sorted(arqs):
                f = os.path.join(raiz, a)
                zf.write(f, os.path.relpath(f, os.path.join(ROOT, 'dist')))
    print('dist/vida-na-ilha/ + dist/vida-na-ilha.zip ·', os.path.getsize(z) // 1024, 'KB · sem chaves ✓')


LEIAME = """VIDA NA ILHA · pacote estático (versão %s)

Como jogar
- Abra index.html (com IA) ou vida-na-ilha-sem-ia.html (sem IA) no navegador.
  Funciona com duplo clique (file://), mas instalar e jogar offline só funciona
  servido por http(s): GitHub Pages, Netlify, ou "python3 -m http.server" nesta pasta
  e abra http://localhost:8000/.
- No celular, abra pelo endereço https e use "Adicionar à tela inicial".

IA
- Este pacote NÃO contém nenhuma chave. A conversa por IA usa o endpoint do Worker
  (server/worker.js no repositório) configurado pelo dono do jogo. Sem ele o jogo usa
  o motor de conversa offline.

Arquivos
- index.html, vida-na-ilha-sem-ia.html: o jogo inteiro (um arquivo cada)
- manifest.webmanifest, sw.js, icons/: instalação e modo offline
- assets/: sprites e atlas (opcional; o jogo já leva o essencial embutido)
- MANUAL.md: manual do jogador
"""

if '--pacote' in sys.argv:
    pacote()
