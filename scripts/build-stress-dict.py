#!/usr/bin/env python3
"""Стискає словник наголосів lang-uk у компактний файл для застосунку.

Джерело: https://github.com/lang-uk/ukrainian-word-stress-dictionary (stress.txt),
сформований на основі «Словників України» УМІФ НАН України.

    git clone --depth 1 https://github.com/lang-uk/ukrainian-word-stress-dictionary /tmp/usd
    python3 scripts/build-stress-dict.py /tmp/usd/stress.txt stress/uk-stress.dat

Формат (після gzip): відсортовані слова без наголосу, по одному в рядку, з
префіксним стисненням. Перший символ рядка — довжина спільного з попереднім
словом префікса ('0'..'9', далі 'A'..'Z'), потім решта слова, потім код наголосу:
номер наголошеної голосної (з 1); варіанти для омографів — через '|',
подвійний допустимий наголос — через '+'. Кожен BLOCK-й рядок починається з
повного слова (префікс '0'), щоб застосунок міг шукати двійковим пошуком.
"""
import sys, re, gzip, collections

ACUTE = '\u0301'
VOWELS = set('аеєиіїоуюя')
WORD_RE = re.compile(r"^[а-щьюяєіїґ'\-]+$")
BLOCK = 64

src, dst = sys.argv[1], sys.argv[2]
d = collections.defaultdict(set)
for line in open(src, encoding='utf-8'):
    w = line.strip().lower().replace('\u2019', "'").replace('\u02bc', "'")
    if not w or ' ' in w:
        continue
    plain = w.replace(ACUTE, '')
    if not WORD_RE.match(plain):
        continue
    if sum(c in VOWELS for c in plain) < 2:
        continue
    pos, k = [], 0
    for c in w:
        if c in VOWELS:
            k += 1
        elif c == ACUTE:
            pos.append(k)
    if pos:
        d[plain].add(tuple(pos))

out, prev = [], ''
for i, w in enumerate(sorted(d)):
    p = 0
    if i % BLOCK:
        while p < 35 and p < len(prev) and p < len(w) and prev[p] == w[p]:
            p += 1
    code = '|'.join('+'.join(map(str, v)) for v in sorted(d[w]))
    out.append((chr(0x30 + p) if p < 10 else chr(0x41 + p - 10)) + w[p:] + code)
    prev = w

data = '\n'.join(out).encode('utf-8')
open(dst, 'wb').write(gzip.compress(data, 9, mtime=0))
amb = sum(len(v) > 1 for v in d.values())
print(f'{len(d)} слів, омографів {amb}, {len(data)} байт → {dst}', file=sys.stderr)
