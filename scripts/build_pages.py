"""지역·단지 × 상품 단어 → 키워드 1만 개 → keywords/봄날애커튼_키워드_10000.xlsx + data/site-pages.json

  python -I scripts/build_places.py   # 먼저
  python -I scripts/build_pages.py

단어는 업체가 실제 다루는 것만(네이버 플레이스 메뉴·대표 키워드, 블로그 tear4545 시공 후기 제목에 나온 상품).
우선순위: 1 수원·동탄·구 × 전체 단어 / 2 동·생활권 × 핵심 단어 / 3 단지 × 커튼·블라인드
          4 동·생활권 × 나머지 단어 / 5 단지 × 나머지 단어(세대 수 큰 단지부터)
오픈 묶음(wave): post-launch 고정 규칙 — 우선순위 순으로 4등분(25→50→75→100%).
검색량은 재지 않았다(빈칸).
"""
import json, re, sys
from collections import Counter
from pathlib import Path
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment

sys.stdout.reconfigure(encoding='utf-8')
ROOT = Path(__file__).resolve().parent.parent
SITE_URL = 'https://bomnalcurtain.example'  # lib/site.ts 와 같게 — 도메인 받으면 바꾼다
TARGET = 10000

GROUPS = {  # lib/compose.ts SVC 키 = /service/<키>/
    '커튼': ['커튼', '맞춤커튼', '거실커튼', '안방커튼', '아이방커튼'],
    '암막': ['암막커튼', '형상기억암막커튼'],
    '쉬폰': ['쉬폰커튼', '차르르커튼', '속커튼', '린넨커튼'],
    '이중': ['이중커튼', '겉커튼'],
    '형상기억': ['형상기억커튼'],
    '전동': ['전동커튼'],
    '블라인드': ['블라인드', '거실블라인드', '베란다블라인드', '주방블라인드'],
    '콤비': ['콤비블라인드'],
    '우드': ['우드블라인드'],
    '알루미늄': ['알루미늄블라인드'],
    '롤스크린': ['롤스크린', '방염롤스크린'],
    '쉐이드': ['트리플쉐이드', '유니슬랫', '버티컬'],
    '상가': ['사무실블라인드', '상가블라인드', '사무실커튼', '상가커튼'],
    '시공': ['커튼설치', '커튼시공', '블라인드설치', '블라인드시공', '커튼맞춤제작', '블라인드맞춤제작', '커튼실측', '커튼견적', '커튼가격', '블라인드가격'],
    '업체': ['커튼블라인드', '커튼집', '커튼업체', '커튼매장', '커튼전문점', '블라인드업체', '커튼추천', '커튼잘하는곳', '블라인드추천', '블라인드잘하는곳', '입주커튼'],
}
SERVICE = {w: g for g, ws in GROUPS.items() for w in ws}
WORDS = [w for ws in GROUPS.values() for w in ws]
CORE = ['커튼', '블라인드', '커튼블라인드', '암막커튼', '차르르커튼', '이중커튼', '콤비블라인드', '커튼집', '커튼업체', '커튼설치', '블라인드설치', '커튼맞춤제작']
CX_FIRST = ['커튼', '블라인드']
CX_REST = ['커튼블라인드', '암막커튼', '차르르커튼', '이중커튼', '콤비블라인드', '우드블라인드', '알루미늄블라인드', '전동커튼', '거실커튼', '쉬폰커튼']
NEW_YEAR = 2024  # 이 해 이후 사용승인 단지에만 '입주커튼'

places = json.load(open(ROOT / 'data/places.json', encoding='utf-8'))['places']
slugify = lambda s: re.sub(r'-+', '-', re.sub(r'[^0-9A-Za-z가-힣-]', '', s.replace(' ', '-'))).strip('-')

rows = []  # (prio, sort, label, word)
for key, p in places.items():
    k = p['kind']
    if k in ('시', '구'):
        rows += [(1, i, key, w) for i, w in enumerate(WORDS)]
    elif k in ('동', '생활권'):
        rows += [(2 if w in CORE else 4, i, key, w) for i, w in enumerate(WORDS)]
cx = sorted([(k, p) for k, p in places.items() if p['kind'] == '단지'], key=lambda x: -x[1]['cx']['hh'])
for n, (key, p) in enumerate(cx):
    rows += [(3, n, key, w) for w in CX_FIRST]
    if p['cx']['year'] >= NEW_YEAR:
        rows.append((3, n, key, '입주커튼'))
for wi, w in enumerate(CX_REST):  # 단어를 한 바퀴씩 — 모자라면 큰 단지부터 채워 TARGET 에서 멈춘다
    rows += [(5, wi * 10000 + n, key, w) for n, (key, p) in enumerate(cx)]
rows.sort(key=lambda r: (r[0], r[1]))
rows = rows[:TARGET]
assert len(rows) == TARGET, len(rows)

pages, seen = [], set()
for i, (prio, _, key, w) in enumerate(rows, 1):
    p = places[key]
    kw = f'{key} {w}'
    slug = slugify(kw)
    assert slug not in seen, slug
    seen.add(slug)
    pages.append(dict(n=i, no=i, kw=kw, slug=slug, label=key, place=key, city=p['city'], word=w, service=SERVICE[w], mod='',
                      unit=p['kind'], prio=prio, wave=(i - 1) * 4 // TARGET + 1))
json.dump({'pages': pages}, open(ROOT / 'data/site-pages.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)

wb = Workbook(); ws = wb.active; ws.title = '키워드'
ws.append(['No', '키워드', '우선순위', '도시', '지역 표기', '지역 단위', '단어', '상품 묶음', 'URL', '오픈 묶음', '검색량'])
for p in pages:
    ws.append([p['no'], p['kw'], p['prio'], p['city'], p['label'], p['unit'], p['word'], p['service'], f"{SITE_URL}/{p['slug']}/", p['wave'], None])
for c in ws[1]:
    c.font = Font(bold=True, color='FFFFFF'); c.fill = PatternFill('solid', fgColor='3A4A3F'); c.alignment = Alignment(horizontal='center')
for col, wd in zip('ABCDEFGHIJK', [7, 34, 8, 7, 26, 9, 16, 10, 62, 9, 8]):
    ws.column_dimensions[col].width = wd
ws.freeze_panes = 'A2'
(ROOT / 'keywords').mkdir(exist_ok=True)
wb.save(ROOT / 'keywords' / '봄날애커튼_키워드_10000.xlsx')

print('페이지', len(pages), '묶음', dict(Counter(p['wave'] for p in pages)))
print('단위', dict(Counter(p['unit'] for p in pages)), '도시', dict(Counter(p['city'] for p in pages)))
print('우선순위', dict(Counter(p['prio'] for p in pages)))
print('상품 묶음', dict(Counter(p['service'] for p in pages)))
print('가장 긴 키워드', max(pages, key=lambda p: len(p['kw']))['kw'])
