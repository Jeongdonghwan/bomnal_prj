"""지역·단지 사실 → data/places.json  (수원 4개 구 + 화성 동탄구)

  python -I scripts/build_places.py

출처(공공데이터만):
  K-apt 공동주택관리정보시스템 '단지 기본정보' 2026.10.26 추출 (data/raw/kapt_basic_20261026.xlsx)
    — 단지명·법정동·사용승인일·세대수·동수·복도유형·최고층수·난방방식만 쓴다.
  행정안전부 '행정동별 세대원수별 주민등록 세대수' 2026.09.30 (data/raw/mois_households_20260930.csv)
생활권(광교·북수원·서수원·동탄1·2신도시·동탄역·동탄호수공원)은 아래 LIFE 의 법정동 묶음으로 단지를 합친다.
동탄1~9동(행정동)은 법정동과 경계가 달라 단지를 붙이지 않고 세대 수만 쓴다.
"""
import csv, json, re, sys, warnings
from collections import Counter
from pathlib import Path
import openpyxl

warnings.filterwarnings('ignore')
sys.stdout.reconfigure(encoding='utf-8')
ROOT = Path(__file__).resolve().parent.parent
GU = {'수원장안구': ('수원', '장안구'), '수원권선구': ('수원', '권선구'), '수원팔달구': ('수원', '팔달구'),
      '수원영통구': ('수원', '영통구'), '화성동탄구': ('동탄', '동탄구')}
# 다른 시·도에도 같은 이름이 있거나 두 글자라 헷갈리는 동 → 앞에 '수원'·'동탄'을 붙여 표기
AMBIG = {'신동', '하동', '지동', '교동', '평동', '탑동', '능동', '목동', '송동', '정자동', '금곡동', '장지동', '청계동',
         '영천동', '반송동', '고등동', '연무동', '여울동', '석우동', '산척동', '율전동', '천천동', '이목동', '영화동'}
SKIP_DONG = {'매산로2가', '매산로3가', '교동'}
ADMIN_ONLY = {'율천동': '장안구', '곡선동': '권선구', '행궁동': '팔달구'}  # 행정동 이름으로만 찾는 곳(세대 수만)
LIFE = {  # 생활권: (도시, 표기, 법정동 묶음, 한 줄 설명 — 행정구역 사실만)
    '광교': ('수원', ['이의동', '하동'], '영통구 이의동·하동 일대'),
    '북수원': ('수원', ['정자동', '천천동', '율전동', '파장동', '조원동', '송죽동'], '장안구 정자동·천천동·율전동·파장동·조원동 일대'),
    '서수원': ('수원', ['호매실동', '금곡동', '당수동', '오목천동', '고색동', '탑동', '구운동'], '권선구 호매실동·금곡동·당수동·오목천동·고색동 일대'),
    '동탄1신도시': ('동탄', ['반송동', '석우동', '능동'], '동탄구 반송동·석우동·능동 일대'),
    '동탄2신도시': ('동탄', ['청계동', '영천동', '여울동', '목동', '산척동', '장지동', '송동', '신동'], '동탄구 청계동·영천동·여울동·목동·산척동·장지동·송동·신동 일대'),
    '동탄역': ('동탄', ['여울동', '청계동', '영천동'], '동탄구 여울동·청계동·영천동 일대'),
    '동탄호수공원': ('동탄', ['송동', '산척동'], '동탄구 송동·산척동 일대'),
}


def num(v):
    try: return int(float(v))
    except (TypeError, ValueError): return 0


def clean(name):  # 단지명: 끝의 '아파트' 떼기, 공백 정리
    n = re.sub(r'\s+', ' ', name).strip()
    n = re.sub(r'\s*입주자대표회의$', '', n)          # K-apt 에 관리 주체 이름으로 등록된 단지
    n = re.sub(r'\s*\([^)]*\)\s*', ' ', n).strip()   # (살구마을)·(65BL)·(Y CITY) 같은 괄호 설명
    n = n.replace(',', '·')
    n = re.sub(r'\s*아파트$', '', n)
    return n


ws = openpyxl.load_workbook(ROOT / 'data/raw/kapt_basic_20261026.xlsx', read_only=True)['sheet1']
ws.reset_dimensions()
it = ws.iter_rows(values_only=True); next(it); head = next(it)
rows = [r for r in (dict(zip(head, x)) for x in it) if r['시도'] == '경기도' and r['시군구'] in GU and r['단지명']]
apts = []
for r in rows:
    city, gu = GU[r['시군구']]
    hh = num(r['세대수'])
    year = num(str(r['사용승인일'] or '')[:4])
    if r['단지분류'] not in ('아파트', '주상복합') or not year or hh < 100:
        continue
    apts.append(dict(name=clean(r['단지명']), city=city, gu=gu, dong=r['동리'], year=year, hh=hh, blocks=num(r['동수']),
                     floor=num(r['최고층수(건축물대장상)']) or num(r['최고층수']), hall=r['복도유형'] or '', heat=r['난방방식'] or ''))

mois = [r for r in csv.DictReader(open(ROOT / 'data/raw/mois_households_20260930.csv', encoding='cp949'))
        if r['시도명'] == '경기도' and (r['시군구명'].startswith('수원시') or r['시군구명'] == '화성시 동탄구') and r['읍면동명']]


def households(gu, dong):
    base = dong[:-1]
    got = [r for r in mois if r['시군구명'].endswith(gu) and (r['읍면동명'] == dong or re.fullmatch(r'제?\d+동', r['읍면동명'][len(base):]) and r['읍면동명'].startswith(base))]
    if not got: return None
    t = sum(int(r['전체세대수']) for r in got)
    return dict(total=t, one=round(sum(int(r['1인세대']) for r in got) * 100 / t), family=round(sum(int(r['3인세대']) + int(r['4인세대']) for r in got) * 100 / t),
                units=[r['읍면동명'] for r in got])


def summary(a):
    if not a: return None
    a = sorted(a, key=lambda x: -x['hh'])
    return dict(count=len(a), hh=sum(x['hh'] for x in a), oldest=min(x['year'] for x in a), newest=max(x['year'] for x in a),
                since2015=sum(x['year'] >= 2015 for x in a), before2005=sum(x['year'] < 2005 for x in a), maxFloor=max(x['floor'] for x in a),
                top=[dict(name=x['name'], year=x['year'], hh=x['hh'], floor=x['floor'], dong=x['dong']) for x in a[:8]])


places = {}
def add(key, **kw):
    assert key not in places, key
    places[key] = dict(key=key, **kw)

add('수원', name='수원', city='수원', kind='시', gu='', parent='', admin='경기 수원시', note='장안구·권선구·팔달구·영통구 4개 구',
    apt=summary([a for a in apts if a['city'] == '수원']), hh=None)
add('동탄', name='동탄', city='동탄', kind='시', gu='동탄구', parent='', admin='경기 화성시 동탄구', note='화성시 동탄구(동탄1~9동)',
    apt=summary([a for a in apts if a['city'] == '동탄']), hh=None)
for gu in ['영통구', '권선구', '장안구', '팔달구']:
    got = [r for r in mois if r['시군구명'] == f'수원시 {gu}']
    t = sum(int(r['전체세대수']) for r in got)
    add(f'수원 {gu}', name=gu, city='수원', kind='구', gu=gu, parent='수원', admin=f'경기 수원시 {gu}', note=f'수원시 {gu}',
        apt=summary([a for a in apts if a['gu'] == gu]), hh=dict(total=t, one=round(sum(int(r['1인세대']) for r in got) * 100 / t),
        family=round(sum(int(r['3인세대']) + int(r['4인세대']) for r in got) * 100 / t), units=[]))
for key, (city, dongs, note) in LIFE.items():
    add(key, name=key, city=city, kind='생활권', gu='동탄구' if city == '동탄' else '', parent=city, admin=f"경기 {'수원시' if city == '수원' else '화성시 동탄구'} {'·'.join(dongs[:3])}",
        note=note, apt=summary([a for a in apts if a['city'] == city and a['dong'] in dongs]), hh=None)
dongs = sorted({(a['city'], a['gu'], a['dong']) for a in apts if a['dong'] not in SKIP_DONG})
for city, gu, dong in dongs:
    key = f'{city} {dong}' if dong in AMBIG else dong
    add(key, name=dong, city=city, kind='동', gu=gu, parent=f'수원 {gu}' if city == '수원' else '동탄',
        admin=f"경기 {'수원시 ' + gu if city == '수원' else '화성시 동탄구'} {dong}", note='',
        apt=summary([a for a in apts if a['gu'] == gu and a['dong'] == dong]), hh=households(gu, dong))
for dong, gu in ADMIN_ONLY.items():
    add(dong, name=dong, city='수원', kind='동', gu=gu, parent=f'수원 {gu}', admin=f'경기 수원시 {gu} {dong}', note='행정동', apt=None, hh=households(gu, dong))
for i in range(1, 10):
    d = f'동탄{i}동'
    add(d, name=d, city='동탄', kind='동', gu='동탄구', parent='동탄', admin=f'경기 화성시 동탄구 {d}', note='행정동', apt=None, hh=households('동탄구', d))

# 단지 — 이름이 겹치면 동 이름을 앞에 붙인다. 지역 표기와 겹치는 이름도 같게 처리
dong_key = {(p['gu'], p['name']): k for k, p in places.items() if p['kind'] == '동'}
cnt = Counter(a['name'] for a in apts)
n_apt = 0
for a in sorted(apts, key=lambda x: (-x['hh'], x['name'])):
    if a['dong'] in SKIP_DONG: continue
    key = a['name'] if cnt[a['name']] == 1 and a['name'] not in places else f"{a['dong']} {a['name']}"
    if key in places: continue
    pk = dong_key[(a['gu'], a['dong'])]
    add(key, name=a['name'], city=a['city'], kind='단지', gu=a['gu'], parent=pk, admin=places[pk]['admin'], note='',
        apt=None, hh=None, cx=dict(year=a['year'], hh=a['hh'], blocks=a['blocks'], floor=a['floor'], hall=a['hall'], heat=a['heat'], dong=a['dong']))
    n_apt += 1

json.dump({'_source': 'K-apt 단지 기본정보 2026.10.26 · 행정안전부 주민등록 세대 2026.09.30', 'cityOrder': ['수원', '동탄'], 'places': places},
          open(ROOT / 'data/places.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
k = Counter(p['kind'] for p in places.values())
print(dict(k), '세대 수 붙은 동', sum(1 for p in places.values() if p['kind'] == '동' and p['hh']))
print([k for k, p in places.items() if p['kind'] == '동'])
print([k for k, p in places.items() if p['kind'] == '단지'][:25])
