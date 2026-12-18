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
import os, sys, hashlib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = os.path.join(ROOT, 'src', 'base', 'vida-v15.html')
OUT = os.path.join(ROOT, 'index.html')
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
]

s = open(BASE, encoding='utf-8').read()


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


for kind, rel in STEPS:
    p = os.path.join(ROOT, 'src', rel)
    code = open(p, encoding='utf-8').read()
    if kind == 'patch':
        exec(compile(code, p, 'exec'), {'R': R, 'R_after': R_after, '__file__': p})
    else:
        insert_js(rel, code)

open(OUT, 'w', encoding='utf-8').write(s)
print('index.html', len(s), 'bytes · sha1', hashlib.sha1(s.encode()).hexdigest()[:12])
